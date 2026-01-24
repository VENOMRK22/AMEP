'use server'

import { createClient } from '@/lib/supabase/server'

export type ChatMessage = {
    id: string
    session_id: string
    user_id: string
    full_name: string
    content: string
    is_system: boolean
    created_at: string
}

export async function sendLiveMessage(sessionId: string, content: string) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) throw new Error('Unauthorized')

    // Get user details (full name)
    // Ideally we fetch this from profile, but for now we can rely on metadata or fetch profile
    // Let's fetch profile to be sure
    const { data: profile } = await supabase
        .from('profiles')
        .select('full_name')
        .eq('id', user.id)
        .single()

    const fullName = profile?.full_name || user.user_metadata?.full_name || 'Participant'

    const { error } = await supabase.from('live_session_messages').insert({
        session_id: sessionId,
        user_id: user.id,
        full_name: fullName,
        content,
        is_system: false
    })

    if (error) {
        console.error('SERVER ACTION ERROR (sendLiveMessage):', JSON.stringify(error, null, 2))
        throw new Error(`DB Insert Failed: ${error.message} (${error.code})`)
    }
}

export async function getLiveMessages(sessionId: string, limit = 50): Promise<ChatMessage[]> {
    const supabase = await createClient()

    const { data, error } = await supabase
        .from('live_session_messages')
        .select('*')
        .eq('session_id', sessionId)
        .order('created_at', { ascending: false })
        .limit(limit)

    if (error) {
        console.error('Failed to fetch messages:', error)
        return []
    }

    return data.reverse() as ChatMessage[]
}
