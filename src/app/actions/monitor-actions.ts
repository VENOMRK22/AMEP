'use server'

import { createClient } from '@/lib/supabase/server'
import { formatDistanceToNow } from 'date-fns'

export type MonitorTeamSummary = {
    id: string
    name: string
    progress: number
    status: 'To Do' | 'In Progress' | 'Review' | 'Done'
    last_activity: string // "2 hours ago"
    last_activity_date: string // ISO date for sorting
    member_count: number
    has_alert: boolean
    alert_message?: string
}

export type TaskHistoryItem = {
    id: string
    task_title: string
    old_status: string | null
    new_status: string | null
    changed_by_name: string
    created_at_formatted: string // "2 days ago"
    created_at: string
}

/**
 * Get summary of all teams in a project for the Command Center
 */
export async function getProjectTeamsSummary(projectId: string): Promise<MonitorTeamSummary[]> {
    const supabase = await createClient()

    // 1. Fetch teams with their members count and task history
    const { data: teams, error } = await supabase
        .from('project_teams')
        .select(`
            id,
            name,
            progress,
            created_at,
            team_members(count),
            task_history(
                created_at,
                new_status
            )
        `)
        .eq('project_id', projectId)
        .order('name')

    if (error || !teams) {
        console.error('Error fetching project teams:', error)
        return []
    }

    // 2. Process each team
    return teams.map((team: any) => {
        // Find last activity
        const history = team.task_history || []
        const sortedHistory = history.sort((a: any, b: any) =>
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        )
        const lastActivityDate = sortedHistory[0]?.created_at || team.created_at

        // Determine Status based on progress
        const progress = Number(team.progress) || 0
        let status: 'To Do' | 'In Progress' | 'Review' | 'Done' = 'To Do'
        if (progress > 0 && progress < 100) status = 'In Progress'
        if (progress === 100) status = 'Done'
        // 'Review' logic could be complex, keeping simple for now

        // Alert Logic (Mock: If no activity in 3 days)
        const daysSinceActivity = (Date.now() - new Date(lastActivityDate).getTime()) / (1000 * 60 * 60 * 24)
        const hasAlert = daysSinceActivity > 3
        const alertMessage = hasAlert ? 'No activity for 3+ days' : undefined

        return {
            id: team.id,
            name: team.name,
            progress,
            status,
            last_activity: formatDistanceToNow(new Date(lastActivityDate), { addSuffix: true }),
            last_activity_date: lastActivityDate,
            member_count: team.team_members[0]?.count || 0,
            has_alert: hasAlert,
            alert_message: alertMessage
        }
    })
}

/**
 * Get full task history for a specific team
 */
export async function getTeamTaskHistory(teamId: string): Promise<TaskHistoryItem[]> {
    const supabase = await createClient()

    const { data: history, error } = await supabase
        .from('task_history')
        .select(`
            id,
            task_title,
            old_status,
            new_status,
            created_at,
            profiles(full_name)
        `)
        .eq('team_id', teamId)
        .order('created_at', { ascending: false })

    if (error) {
        console.error('Error fetching team history:', error)
        return []
    }

    return history.map((item: any) => ({
        id: item.id,
        task_title: item.task_title || 'Unknown Task',
        old_status: item.old_status,
        new_status: item.new_status,
        changed_by_name: item.profiles?.full_name || 'Unknown User',
        created_at_formatted: formatDistanceToNow(new Date(item.created_at), { addSuffix: true }),
        created_at: item.created_at
    }))
}

export type TeamSuggestion = {
    id: string
    suggestion: string
    created_at: string
    teacher_name: string
}

export async function sendTeamSuggestion(teamId: string, suggestion: string) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return { error: 'Not authenticated' }

    const { error } = await supabase
        .from('team_suggestions')
        .insert({
            team_id: teamId,
            teacher_id: user.id,
            suggestion
        })

    if (error) {
        console.error('Error sending suggestion:', error)
        return { error: 'Failed to send suggestion' }
    }
    return { success: true }
}

export async function getTeamSuggestions(teamId: string): Promise<TeamSuggestion[]> {
    const supabase = await createClient()

    const { data, error } = await supabase
        .from('team_suggestions')
        .select(`
            id,
            suggestion,
            created_at,
            profiles(full_name)
        `)
        .eq('team_id', teamId)
        .order('created_at', { ascending: false })

    if (error) {
        console.error('Error fetching suggestions:', error)
        return []
    }

    return data.map((item: any) => ({
        id: item.id,
        suggestion: item.suggestion,
        created_at: item.created_at,
        teacher_name: item.profiles?.full_name || 'Teacher'
    }))
}
