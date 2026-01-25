'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

// Types
export type StudentProject = {
    id: string
    title: string
    driving_question: string | null
    subject: string | null
    standard: string | null
    duration: string | null
    status: string
    created_at: string
    class_id: string
    class_name?: string
    team_id?: string
    team_name?: string
    is_new?: boolean
}

export type TeamMember = {
    id: string
    name: string
    role?: string
    avatar_url?: string
}

export type TeamTask = {
    id: string
    title: string
    description: string | null
    status: 'todo' | 'in_progress' | 'review' | 'done'
    priority: 'low' | 'medium' | 'high'
    assigned_to: string | null
    assigned_to_name?: string
    milestone_title?: string
    created_at: string
}

export type TeamMessage = {
    id: string
    sender_id: string
    sender_name: string
    content: string
    is_report: boolean
    created_at: string
}

export type ProjectNotification = {
    id: string
    project_id: string
    project_title: string
    type: string
    title: string
    message: string
    is_read: boolean
    created_at: string
}

// === SERVER ACTIONS ===

/**
 * Get all published projects for classes where current student is enrolled
 */
export async function getStudentProjects(): Promise<StudentProject[]> {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return []

    // 1. Get all class IDs where student is a member
    const { data: memberships } = await supabase
        .from('class_members')
        .select('class_id')
        .eq('user_id', user.id)
        .eq('role', 'student')
        .eq('status', 'active')

    if (!memberships || memberships.length === 0) return []

    const classIds = memberships.map(m => m.class_id)

    // 2. Get published projects for those classes
    const { data: projects, error } = await supabase
        .from('projects')
        .select(`
            *,
            classes(name)
        `)
        .in('class_id', classIds)
        .eq('status', 'published')
        .order('created_at', { ascending: false })

    if (error || !projects) return []

    // 3. Get student's team for each project
    const projectIds = projects.map(p => p.id)
    const { data: teamMemberships } = await supabase
        .from('team_members')
        .select(`
            team_id,
            project_teams(id, name, project_id)
        `)
        .eq('student_id', user.id)

    const studentTeams = new Map<string, { team_id: string, team_name: string }>()
    teamMemberships?.forEach((tm: any) => {
        if (tm.project_teams) {
            studentTeams.set(tm.project_teams.project_id, {
                team_id: tm.project_teams.id,
                team_name: tm.project_teams.name
            })
        }
    })

    // 4. Check for unread notifications
    const { data: notifications } = await supabase
        .from('project_notifications')
        .select('project_id')
        .eq('user_id', user.id)
        .eq('is_read', false)

    const unreadProjectIds = new Set(notifications?.map(n => n.project_id) || [])

    return projects.map(p => ({
        id: p.id,
        title: p.title,
        driving_question: p.driving_question,
        subject: p.subject,
        standard: p.standard,
        duration: p.duration,
        status: p.status,
        created_at: p.created_at,
        class_id: p.class_id,
        class_name: p.classes?.name ?? 'Unknown Class',
        team_id: studentTeams.get(p.id)?.team_id,
        team_name: studentTeams.get(p.id)?.team_name,
        is_new: unreadProjectIds.has(p.id)
    }))
}

/**
 * Get student's team and teammates for a project
 */
export async function getStudentTeam(projectId: string): Promise<{ team: { id: string, name: string, progress: number } | null, members: TeamMember[] }> {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { team: null, members: [] }

    // Find the team the student belongs to for this project
    const { data: teamMemberships } = await supabase
        .from('team_members')
        .select(`
            team_id,
            project_teams(id, name, project_id, progress)
        `)
        .eq('student_id', user.id)

    if (!teamMemberships || teamMemberships.length === 0) {
        return { team: null, members: [] }
    }

    // Find the membership that matches the requested project ID
    const matchingMembership = teamMemberships.find((tm: any) =>
        tm.project_teams && tm.project_teams.project_id === projectId
    )

    if (!matchingMembership) {
        return { team: null, members: [] }
    }

    const teamData = matchingMembership?.project_teams
    if (!teamData || typeof teamData !== 'object') {
        return { status: 'ERROR', message: 'No team assigned' }
    }
    const teamId = teamData.id

    // Get all team members with their profile info
    const { data: members } = await supabase
        .from('team_members')
        .select(`
            student_id,
            role,
            profiles(id, full_name, avatar_url)
        `)
        .eq('team_id', teamId)

    const teamMembers: TeamMember[] = members?.map((m: any) => ({
        id: m.student_id,
        name: m.profiles?.full_name || 'Unknown',
        role: m.role,
        avatar_url: m.profiles?.avatar_url
    })) || []

    return {
        team: {
            id: teamId,
            name: teamData.name,
            progress: teamData.progress || 0
        },
        members: teamMembers
    }
}

/**
 * Get project details including milestones
 */
export async function getProjectDetails(projectId: string) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return null

    const { data: project, error } = await supabase
        .from('projects')
        .select(`
            *,
            project_milestones(*)
        `)
        .eq('id', projectId)
        .single()

    if (error || !project) return null

    // Mark any notifications as read
    await supabase
        .from('project_notifications')
        .update({ is_read: true })
        .eq('user_id', user.id)
        .eq('project_id', projectId)

    return project
}

/**
 * Get tasks for student's team (Kanban board)
 */
export async function getTeamTasks(teamId: string): Promise<TeamTask[]> {
    const supabase = await createClient()

    // 1. Fetch existing tasks
    const { data: tasks, error } = await supabase
        .from('team_tasks')
        .select(`
            *,
            profiles:profiles!assigned_to(full_name),
            project_milestones(title)
        `)
        .eq('team_id', teamId)
        .order('created_at', { ascending: false })

    if (error) return []

    // 2. CHECK IF EMPTY: If so, seed from Milestones
    if (!tasks || tasks.length === 0) {
        console.log(`[getTeamTasks] No tasks found for Team ${teamId}. Checking for milestones to seed...`)

        // A. Get Project ID from Team
        const { data: teamData } = await supabase
            .from('project_teams')
            .select('project_id')
            .eq('id', teamId)
            .single()

        if (teamData?.project_id) {
            // B. Get Milestones
            const { data: milestones } = await supabase
                .from('project_milestones')
                .select('*')
                .eq('project_id', teamData.project_id)
                .order('week_number', { ascending: true })

            if (milestones && milestones.length > 0) {
                console.log(`[getTeamTasks] Found ${milestones.length} milestones. Seeding tasks...`)

                // C. Prepare Tasks
                const { data: { user } } = await supabase.auth.getUser() // Needed for created_by

                const newTasks = milestones.map((m: any) => ({
                    team_id: teamId,
                    milestone_id: m.id,
                    title: m.title, // Use Milestone Title as Task Title
                    description: m.description, // Use Milestone Description
                    status: 'todo',
                    priority: 'medium',
                    created_by: user?.id || null // Audit who triggered the seed
                }))

                // D. Insert Tasks
                const { data: insertedTasks, error: seedError } = await supabase
                    .from('team_tasks')
                    .insert(newTasks)
                    .select(`
                        *,
                        profiles:profiles!assigned_to(full_name),
                        project_milestones(title)
                    `)
                    .order('created_at', { ascending: false })

                if (!seedError && insertedTasks) {
                    console.log(`[getTeamTasks] Successfully seeded ${insertedTasks.length} tasks.`)
                    // Map to return type
                    return insertedTasks.map((t: any) => ({
                        id: t.id,
                        title: t.title,
                        description: t.description,
                        status: t.status,
                        priority: t.priority,
                        assigned_to: t.assigned_to,
                        assigned_to_name: t.profiles?.full_name,
                        milestone_title: t.project_milestones?.title,
                        created_at: t.created_at
                    }))
                } else {
                    console.error("[getTeamTasks] Seeding failed:", seedError)
                }
            }
        }
    }

    // Return existing tasks if no seeding happened
    return (tasks || []).map((t: any) => ({
        id: t.id,
        title: t.title,
        description: t.description,
        status: t.status,
        priority: t.priority,
        assigned_to: t.assigned_to,
        assigned_to_name: t.profiles?.full_name,
        milestone_title: t.project_milestones?.title,
        created_at: t.created_at
    }))
}

/**
 * Create a new task
 */
export async function createTask(teamId: string, data: { title: string, description?: string, priority?: string, assigned_to?: string, milestone_id?: string }) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { success: false, error: 'Unauthorized' }

    const { data: task, error } = await supabase
        .from('team_tasks')
        .insert({
            team_id: teamId,
            title: data.title,
            description: data.description || null,
            priority: data.priority || 'medium',
            assigned_to: data.assigned_to || null,
            milestone_id: data.milestone_id || null,
            created_by: user.id,
            status: 'todo'
        })
        .select()
        .single()

    if (error) return { success: false, error: error.message }
    return { success: true, data: task }
}

/**
 * Update task status (for Kanban drag and drop)
 */
export async function updateTaskStatus(taskId: string, status: 'todo' | 'in_progress' | 'review' | 'done') {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return { success: false, error: 'Unauthorized' }

    // 1. Get current task details to know team & old status
    const { data: currentTask, error: fetchError } = await supabase
        .from('team_tasks')
        .select('team_id, status, title')
        .eq('id', taskId)
        .single()

    if (fetchError || !currentTask) return { success: false, error: 'Task not found' }

    const oldStatus = currentTask.status
    const teamId = currentTask.team_id

    // 2. Update the task status
    const { error: updateError } = await supabase
        .from('team_tasks')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', taskId)

    if (updateError) return { success: false, error: updateError.message }

    // 3. Insert into task_history
    if (oldStatus !== status) {
        await supabase.from('task_history').insert({
            team_id: teamId,
            task_id: taskId,
            old_status: oldStatus,
            new_status: status,
            changed_by: user.id,
            task_title: currentTask.title
        })
    }

    // 4. Recalculate and update team progress
    // Count all tasks
    const { count: totalTasks, error: countError } = await supabase
        .from('team_tasks')
        .select('*', { count: 'exact', head: true })
        .eq('team_id', teamId)

    // Count done tasks
    const { count: doneTasks, error: doneCountError } = await supabase
        .from('team_tasks')
        .select('*', { count: 'exact', head: true })
        .eq('team_id', teamId)
        .eq('status', 'done')

    console.log(`[UpdateProgress] Team ${teamId}: Total ${totalTasks}, Done ${doneTasks}`)

    if (!countError && !doneCountError && totalTasks !== null) {
        const progress = totalTasks === 0 ? 0 : Math.round((doneTasks! / totalTasks) * 100)
        console.log(`[UpdateProgress] New Progress: ${progress}`)

        const { error: updateTeamError } = await supabase
            .from('project_teams')
            .update({ progress: progress })
            .eq('id', teamId)

        if (updateTeamError) {
            console.error('[UpdateProgress] Failed to update progress:', updateTeamError)
        } else {
            console.log('[UpdateProgress] Success')
        }
    } else {
        console.error('[UpdateProgress] Count Error:', countError, doneCountError)
    }

    revalidatePath('/dashboard/student-projects')
    revalidatePath(`/dashboard/student-projects/${currentTask.team_id}`) // Try to revalidate specific path
    return { success: true }
}

/**
 * Submit peer review for a teammate
 */
export async function submitPeerReview(projectId: string, revieweeId: string, scores: {
    collaboration: number,
    contribution: number,
    communication: number,
    comments?: string
}) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { success: false, error: 'Unauthorized' }

    if (user.id === revieweeId) {
        return { success: false, error: 'Cannot review yourself' }
    }

    const { error } = await supabase
        .from('peer_reviews')
        .upsert({
            project_id: projectId,
            reviewer_id: user.id,
            reviewee_id: revieweeId,
            collaboration_score: scores.collaboration,
            contribution_score: scores.contribution,
            communication_score: scores.communication,
            comments: scores.comments || null
        }, {
            onConflict: 'project_id,reviewer_id,reviewee_id'
        })

    if (error) return { success: false, error: error.message }
    return { success: true }
}

/**
 * Get peer reviews submitted by current student
 */
export async function getMyPeerReviews(projectId: string) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return []

    const { data, error } = await supabase
        .from('peer_reviews')
        .select('reviewee_id, collaboration_score, contribution_score, communication_score')
        .eq('project_id', projectId)
        .eq('reviewer_id', user.id)

    if (error) return []
    return data
}

/**
 * Get team messages (chat)
 */
export async function getTeamMessages(teamId: string): Promise<TeamMessage[]> {
    const supabase = await createClient()

    const { data: messages, error } = await supabase
        .from('team_messages')
        .select(`
            *,
            profiles:profiles!sender_id(full_name)
        `)
        .eq('team_id', teamId)
        .order('created_at', { ascending: true })
        .limit(100)

    if (error || !messages) return []

    return messages.map((m: any) => ({
        id: m.id,
        sender_id: m.sender_id,
        sender_name: m.profiles?.full_name || 'Unknown',
        content: m.content,
        is_report: m.is_report,
        created_at: m.created_at
    }))
}

/**
 * Send a message to team chat
 */
export async function sendTeamMessage(teamId: string, content: string, isReport: boolean = false) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { success: false, error: 'Unauthorized' }

    const { error } = await supabase
        .from('team_messages')
        .insert({
            team_id: teamId,
            sender_id: user.id,
            content,
            is_report: isReport
        })

    if (error) return { success: false, error: error.message }
    return { success: true }
}

/**
 * Get notifications for current user
 */
export async function getProjectNotifications(): Promise<ProjectNotification[]> {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return []

    const { data, error } = await supabase
        .from('project_notifications')
        .select(`
            *,
            projects(title)
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(20)

    if (error || !data) return []

    return data.map((n: any) => ({
        id: n.id,
        project_id: n.project_id,
        project_title: n.projects?.title || 'Unknown Project',
        type: n.type,
        title: n.title || 'New Project',
        message: n.message || '',
        is_read: n.is_read,
        created_at: n.created_at
    }))
}

/**
 * Mark notification as read
 */
export async function markNotificationRead(notificationId: string) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { success: false }

    const { error } = await supabase
        .from('project_notifications')
        .update({ is_read: true })
        .eq('id', notificationId)
        .eq('user_id', user.id)

    return { success: !error }
}
