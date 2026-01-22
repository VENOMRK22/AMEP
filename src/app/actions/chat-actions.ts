'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export type TeamMessage = {
    id: string
    sender_id: string
    sender_name: string
    content: string
    is_report: boolean
    created_at: string
}

export async function sendTeamMessage(teamId: string, content: string, isReport: boolean = false) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return { success: false, error: 'Unauthorized' }

    const { error } = await supabase.from('project_team_chat').insert({
        team_id: teamId,
        sender_id: user.id,
        content,
        is_report: isReport
    })

    if (error) {
        console.error('Error sending message:', error)
        return { success: false, error: error.message }
    }

    return { success: true }
}

export async function getTeamMessages(teamId: string, limit = 50): Promise<TeamMessage[]> {
    const supabase = await createClient()

    const { data, error } = await supabase
        .from('project_team_chat')
        .select(`
            id,
            sender_id,
            content,
            is_report,
            created_at,
            profiles(full_name)
        `)
        .eq('team_id', teamId)
        .order('created_at', { ascending: false }) // Get latest first
        .limit(limit)

    if (error) {
        console.error('Error fetching messages:', error)
        return []
    }

    // Reverse to show oldest first in chat UI
    return data.map((msg: any) => ({
        id: msg.id,
        sender_id: msg.sender_id,
        sender_name: msg.profiles?.full_name || 'Unknown',
        content: msg.content,
        is_report: msg.is_report,
        created_at: msg.created_at
    })).reverse()
}
