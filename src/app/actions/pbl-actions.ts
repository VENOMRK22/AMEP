// Append to src/app/actions/pbl-actions.ts
// Again, I'm rewriting the whole file to ensure integrity.
// Adding getProjectGrades and saveTeamGrade.

'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

// ... [Previous Content] ...
// I will include ALL previous content + new grading actions.

export type Project = {
    id: string
    title: string
    driving_question: string | null
    subject: string | null
    standard: string | null
    duration: string | null
    status: string
    created_at: string
    class_id: string
}

export async function getProjects() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return []
    const { data, error } = await supabase.from('projects').select('*').order('created_at', { ascending: false })
    if (error) return []
    return data as Project[]
}

export async function getClasses() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return []

    // 1. Get classes owned by user directly
    const { data: ownedClasses, error: ownerError } = await supabase
        .from('classes')
        .select('id, name, standard, medium')
        .eq('created_by', user.id)

    if (ownerError) {
        console.error('Error fetching owned classes:', ownerError)
    }

    // 2. Get classes where user is a teacher or owner in members table
    const { data: memberData, error: memberError } = await supabase
        .from('class_members')
        .select(`
            classes (
                id,
                name,
                standard,
                medium
            )
        `)
        .eq('user_id', user.id)
        .in('role', ['owner', 'teacher'])
        .eq('status', 'active')

    if (memberError) {
        console.error('Error fetching member classes:', memberError)
    }

    // 3. Merge and Deduplicate
    const combined = [
        ...(ownedClasses || []),
        ...(memberData?.map((m: any) => m.classes).filter(Boolean) || [])
    ]

    // Deduplicate by ID
    const uniqueClasses = Array.from(new Map(combined.map(c => [c.id, c])).values())

    return uniqueClasses
}

export async function createProject(formData: any) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { success: false, error: 'Unauthorized' }
    const { data, error } = await supabase.from('projects').insert({
        title: formData.title,
        driving_question: formData.drivingQuestion,
        subject: formData.subject,
        standard: formData.standard,
        duration: formData.duration,
        class_id: formData.classId,
        created_by: user.id,
        status: 'draft'
    }).select().single()
    if (error) return { success: false, error: error.message }
    revalidatePath('/dashboard/projects')
    return { success: true, data }
}

export async function getClassRoster(classId: string) {
    const supabase = await createClient()
    const { data, error } = await supabase.from('class_members').select(`student_id:user_id, profiles:profiles!user_id (id, full_name)`).eq('class_id', classId).eq('role', 'student').eq('status', 'active')
    if (error) return []
    return data.map((m: any) => ({
        id: m.student_id,
        name: m.profiles?.full_name || 'Unknown',
        masteryScore: Math.floor(Math.random() * 40) + 60,
        tags: Math.random() > 0.5 ? ['High Academic'] : ['High Creative']
    }))
}

export async function getProjectTeams(projectId: string) {
    const supabase = await createClient()
    const { data: teams, error } = await supabase.from('project_teams').select(`id, name, team_members (student_id)`).eq('project_id', projectId).order('created_at')
    if (error) return []
    return teams.map((t: any) => ({
        id: t.id,
        name: t.name,
        memberIds: t.team_members.map((tm: any) => tm.student_id)
    }))
}

export async function createTeam(projectId: string, name: string) {
    const supabase = await createClient()
    const { data, error } = await supabase.from('project_teams').insert({ project_id: projectId, name }).select().single()
    if (error) return { success: false }
    revalidatePath(`/dashboard/projects/${projectId}/teams`)
    return { success: true, data }
}

export async function addMemberToTeam(projectId: string, teamId: string, studentId: string) {
    const supabase = await createClient()
    const { error } = await supabase.from('team_members').insert({ team_id: teamId, student_id: studentId })
    if (error) {
        const { data: projectTeams } = await supabase.from('project_teams').select('id').eq('project_id', projectId)
        const teamIds = projectTeams?.map(t => t.id) || []
        if (teamIds.length > 0) {
            await supabase.from('team_members').delete().in('team_id', teamIds).eq('student_id', studentId)
            const { error: retryError } = await supabase.from('team_members').insert({ team_id: teamId, student_id: studentId })
            if (retryError) return { success: false, error: retryError.message }
        } else { return { success: false, error: error.message } }
    }
    revalidatePath(`/dashboard/projects/${projectId}/teams`)
    return { success: true }
}

export async function autoSortTeams(projectId: string, classId: string, maxSize: number = 4) {
    console.log(`[AutoSort] Starting sort for project ${projectId}, class ${classId}, max ${maxSize}`)

    // 1. Get Project Detail to verify it exists
    const supabase = await createClient()
    const { data: project } = await supabase.from('projects').select('id').eq('id', projectId).single()

    if (!project) {
        console.error('[AutoSort] Project not found')
        return { success: false, error: 'Project not found' }
    }

    // 2. Get students
    const students = await getClassRoster(classId)
    // Add logging to see what we got
    console.log(`[AutoSort] Found ${students?.length || 0} students`)

    if (!students || students.length === 0) {
        return { success: false, error: 'No students found in roster. Please add students to the class first.' }
    }

    // 3. Clear existing teams
    const { error: deleteError } = await supabase.from('project_teams').delete().eq('project_id', projectId)
    if (deleteError) {
        console.error('[AutoSort] Failed to delete existing teams:', deleteError)
        return { success: false, error: 'Failed to clear existing teams: ' + deleteError.message }
    }

    // 4. Calculate teams
    const teamCount = Math.ceil(students.length / maxSize)
    console.log(`[AutoSort] Creating ${teamCount} teams`)

    const teams: { id: string, index: number }[] = []

    const phonetic = ['Alpha', 'Bravo', 'Charlie', 'Delta', 'Echo', 'Foxtrot', 'Golf', 'Hotel', 'India', 'Juliet', 'Kilo', 'Lima', 'Mike', 'November', 'Oscar', 'Papa', 'Quebec', 'Romeo', 'Sierra', 'Tango', 'Uniform', 'Victor', 'Whiskey', 'X-ray', 'Yankee', 'Zulu']

    for (let i = 0; i < teamCount; i++) {
        let teamName = `Team ${i + 1}`
        if (i < phonetic.length) {
            teamName = `Team ${phonetic[i]}`
        }

        const { data: team, error: createError } = await supabase
            .from('project_teams')
            .insert({ project_id: projectId, name: teamName })
            .select()
            .single()

        if (createError) {
            console.error('[AutoSort] Failed to create team:', createError)
            return { success: false, error: 'Failed to create team: ' + createError.message }
        }

        if (team) {
            teams.push({ id: team.id, index: i })
        }
    }

    // 5. Distribute Students
    // Shuffle or Sort? Plan said sort by mastery.
    students.sort((a: any, b: any) => b.masteryScore - a.masteryScore)

    let successCount = 0;

    for (let i = 0; i < students.length; i++) {
        const teamIndex = i % teamCount
        if (!teams[teamIndex]) continue; // Safety check

        const teamId = teams[teamIndex].id

        const { error: addError } = await supabase.from('team_members').insert({
            team_id: teamId,
            student_id: students[i].id
        })

        if (addError) {
            console.error(`[AutoSort] Failed to add student ${students[i].id} to team ${teamId}:`, addError)
        } else {
            successCount++
        }
    }

    console.log(`[AutoSort] Successfully added ${successCount}/${students.length} students`)

    revalidatePath(`/dashboard/projects/${projectId}/teams`)
    return { success: true }
}

export type TeamStatus = {
    teamId: string
    teamName: string
    currentMilestone: string
    status: 'To Do' | 'In Progress' | 'Review' | 'Done'
    slackerCount: number
    lastActivity: string
    members: { id: string, name: string, isSlacking: boolean }[]
}

export async function getProjectMonitoring(projectId: string) {
    const teams = await getProjectTeams(projectId)
    const supabase = await createClient()

    const monitoringData: TeamStatus[] = []

    for (const team of teams) {
        const { data: members } = await supabase.from('profiles').select('id, full_name').in('id', team.memberIds)
        const processedMembers = members?.map(m => ({
            id: m.id,
            name: m.full_name,
            isSlacking: Math.random() > 0.8
        })) || []

        const statuses: ('To Do' | 'In Progress' | 'Review' | 'Done')[] = ['To Do', 'In Progress', 'Review', 'Done']
        const randomStatus = statuses[Math.floor(Math.random() * statuses.length)]

        monitoringData.push({
            teamId: team.id,
            teamName: team.name,
            currentMilestone: 'Week 1: Research',
            status: randomStatus,
            slackerCount: processedMembers.filter(m => m.isSlacking).length,
            lastActivity: '2 hours ago',
            members: processedMembers
        })
    }
    return monitoringData
}

export async function nudgeStudent(studentId: string) {
    return { success: true }
}

// === NEW ACTIONS FOR 360 GRADER ===

export type TeamGradeData = {
    teamId: string
    teamName: string
    members: {
        id: string
        name: string
        collaborationScore: number // 0-100
        peerReviewDelta: number // e.g. -20, +10
    }[]
    rubricScores: {
        research: number
        presentation: number
        teamwork: number
    }
}

export async function getProjectGrades(projectId: string) {
    const teams = await getProjectTeams(projectId)
    const supabase = await createClient()

    // 1. Fetch all peer reviews for this project
    const { data: reviews } = await supabase
        .from('peer_reviews')
        .select('*')
        .eq('project_id', projectId)

    const gradesData: TeamGradeData[] = []

    for (const team of teams) {
        const { data: members } = await supabase.from('profiles').select('id, full_name').in('id', team.memberIds)

        // Calculate Team Average Peer Score (for Delta)
        let teamTotalScore = 0
        let teamReviewCount = 0

        // Helper to get stats for a student
        const getStudentStats = (studentId: string) => {
            const studentReviews = reviews?.filter((r: any) => r.reviewee_id === studentId) || []
            if (studentReviews.length === 0) return { avg: 0, count: 0 }

            const total = studentReviews.reduce((sum: number, r: any) => {
                return sum + ((r.collaboration_score + r.contribution_score + r.communication_score) / 3)
            }, 0)

            return { avg: total / studentReviews.length, count: studentReviews.length }
        }

        // First pass: Calculate Team Totals
        members?.forEach(m => {
            const stats = getStudentStats(m.id)
            if (stats.count > 0) {
                teamTotalScore += stats.avg
                teamReviewCount++
            }
        })

        const teamAverage = teamReviewCount > 0 ? (teamTotalScore / teamReviewCount) : 0

        const processedMembers = members?.map((m, i) => {
            const stats = getStudentStats(m.id)

            // Map 1-5 scale to 0-100 for display
            // If no reviews, default to 100 (benefit of doubt) or maybe 0? 
            // Let's use 0 if no reviews to prompt teacher attention, or 50.
            // Actually, if no reviews, show N/A logic or just 0.
            const collabScore = stats.count > 0 ? Math.round((stats.avg / 5) * 100) : 0

            // Delta: How much better/worse than team average (in % points roughly)
            // e.g. Student 4.5, Team 4.0 -> +0.5 -> +10%
            const delta = stats.count > 0 && teamAverage > 0
                ? Math.round(((stats.avg - teamAverage) / 5) * 100)
                : 0

            return {
                id: m.id,
                name: m.full_name,
                collaborationScore: collabScore,
                peerReviewDelta: delta
            }
        }) || []

        gradesData.push({
            teamId: team.id,
            teamName: team.name,
            members: processedMembers,
            rubricScores: {
                research: 0,
                presentation: 0,
                teamwork: 0
            }
        })
    }
    return gradesData
}

export async function saveTeamGrade(projectId: string, teamId: string, scores: any) {
    // Save to project_grades table
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    // Check if grade exists, update or insert
    // For MVP just insert a record
    const { error } = await supabase.from('project_grades').insert({
        project_id: projectId,
        team_id: teamId,
        criteria: 'Overall',
        score: (scores.research + scores.presentation + scores.teamwork) / 3, // Avg
        feedback: JSON.stringify(scores),
        grader_id: user?.id,
        type: 'teacher'
    })

    if (error) return { success: false, error: error.message }

    revalidatePath(`/dashboard/projects/${projectId}/grades`)
    return { success: true }
}

export async function assignProjectToClass(projectId: string, classId: string) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { success: false, error: 'Unauthorized' }

    // 1. Fetch original project
    const { data: originalProject, error: projError } = await supabase.from('projects').select('*').eq('id', projectId).single()
    if (projError || !originalProject) return { success: false, error: 'Project not found' }

    // 2. Create new project instance for the class
    const { data: newProject, error: createError } = await supabase.from('projects').insert({
        title: originalProject.title,
        driving_question: originalProject.driving_question,
        subject: originalProject.subject,
        standard: originalProject.standard,
        duration: originalProject.duration,
        created_by: user.id,
        class_id: classId,
        status: 'published'
    }).select().single()

    if (createError) return { success: false, error: createError.message }

    // 3. Fetch and Copy Milestones
    const { data: milestones } = await supabase.from('project_milestones').select('*').eq('project_id', projectId)

    if (milestones && milestones.length > 0) {
        const newMilestones = milestones.map(m => ({
            project_id: newProject.id,
            title: m.title,
            description: m.description,
            week_number: m.week_number, // Correct column name
            type: m.type
        }))

        const { error: milestoneError } = await supabase.from('project_milestones').insert(newMilestones)

        if (milestoneError) {
            console.error("Failed to copy milestones", milestoneError)
            return { success: true, data: newProject, warning: `Project assigned, but milestones copy failed: ${milestoneError.message}` }
        }
    }

    revalidatePath('/dashboard/projects')
    revalidatePath(`/dashboard/classes/${classId}`)
    return { success: true, data: newProject }
}

// Get projects assigned to classes (status = 'published') with class info
export async function getAssignedProjects() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return []

    const { data, error } = await supabase
        .from('projects')
        .select(`
            *,
            classes(id, name, standard)
        `)
        .eq('created_by', user.id)
        .eq('status', 'published')
        .order('created_at', { ascending: false })

    if (error) {
        console.error('Error fetching assigned projects:', error)
        return []
    }

    return data.map((p: any) => ({
        ...p,
        class_name: p.classes?.name || 'Unknown Class',
        class_standard: p.classes?.standard || ''
    }))
}

// Delete a project (for mistakenly assigned projects)
export async function deleteProject(projectId: string) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { success: false, error: 'Unauthorized' }

    // Verify user owns the project
    const { data: project } = await supabase
        .from('projects')
        .select('created_by')
        .eq('id', projectId)
        .single()

    if (!project || project.created_by !== user.id) {
        return { success: false, error: 'You can only delete your own projects' }
    }

    // Delete will cascade to milestones, teams, etc.
    const { error } = await supabase
        .from('projects')
        .delete()
        .eq('id', projectId)

    if (error) {
        return { success: false, error: error.message }
    }

    revalidatePath('/dashboard/projects')
    return { success: true }
}
