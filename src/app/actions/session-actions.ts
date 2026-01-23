'use server'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export async function createSession() {
    // accept formData to satisfy server action signature if used in form
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        throw new Error('Not authenticated')
    }

    // Generate a random 6-character code
    const sessionCode = Math.random().toString(36).substring(2, 8).toUpperCase()

    const { data, error } = await supabase
        .from('live_sessions')
        .insert({
            teacher_id: user.id,
            session_code: sessionCode,
            status: 'active'
        })
        .select()
        .single()

    if (error) {
        console.error('Error creating session:', error)
        throw new Error('Failed to create session')
    }

    redirect(`/dashboard/live-sessions/${data.id}`)
}

export async function joinSession(formData: FormData) {
    const code = formData.get('sessionCode') as string

    if (!code) {
        throw new Error('Session code is required')
    }

    const supabase = await createClient()

    const { data, error } = await supabase
        .from('live_sessions')
        .select('id')
        .eq('session_code', code.toUpperCase().trim())
        .eq('status', 'active')
        .maybeSingle()

    if (error) {
        console.error('Join session error:', error)
        throw new Error(`Database error: ${error.message}`)
    }

    if (!data) {
        throw new Error('Session not found or has ended')
    }

    // Track participant
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
        await supabase
            .from('session_participants')
            .upsert({
                session_id: data.id,
                user_id: user.id
            })
            .select()
    }

    redirect(`/dashboard/live-sessions/${data.id}`)
}

export async function endSession(sessionId: string) {
    const supabase = await createClient()

    // Update status to ended
    const { error } = await supabase
        .from('live_sessions')
        .update({ status: 'ended' })
        .eq('id', sessionId)

    if (error) {
        throw new Error('Failed to end session')
    }

    // No redirect needed from server action if called client-side, 
    // but if form action, we might want to redirect. 
    // Usually end session is triggered via a button that might redirect after.
    // For now, we can redirect to the main list.
    redirect('/dashboard/live-sessions')
}

export async function leaveSession(sessionId: string) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return

    const { error } = await supabase
        .from('session_participants')
        .delete()
        .eq('session_id', sessionId)
        .eq('user_id', user.id)

    if (error) {
        throw new Error('Failed to leave session')
    }

    redirect('/dashboard/live-sessions')
}

export async function getParticipantCount(sessionId: string) {
    const supabase = await createClient()

    const { count, error } = await supabase
        .from('session_participants')
        .select('*', { count: 'exact', head: true })
        .eq('session_id', sessionId)

    if (error) {
        console.error('Error fetching count:', error)
        return 0
    }

    return count || 0
}

export async function updateConfusionScore(sessionId: string, score: number) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return

    await supabase
        .from('session_participants')
        .update({
            confusion_score: score,
            updated_at: new Date().toISOString()
        })
        .eq('session_id', sessionId)
        .eq('user_id', user.id)
}

export async function getConfusionAverage(sessionId: string) {
    const supabase = await createClient()

    // Get stats from active participants (updated in last 15s)
    const fifteenSecondsAgo = new Date(Date.now() - 15000).toISOString()

    const { data, error } = await supabase
        .from('session_participants')
        .select('confusion_score')
        .eq('session_id', sessionId)
        .gt('updated_at', fifteenSecondsAgo)

    if (error || !data || data.length === 0) return 0

    const total = data.reduce((sum, row) => sum + (row.confusion_score || 0), 0)
    return Math.round(total / data.length)
}
