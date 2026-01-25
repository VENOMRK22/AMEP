'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function toggleChatLock(sessionId: string, isLocked: boolean) {
    const supabase = await createClient()

    try {
        const { error } = await supabase
            .from('live_sessions')
            .update({ is_chat_locked: isLocked })
            .eq('id', sessionId)

        if (error) throw error

        revalidatePath(`/dashboard/live-sessions/${sessionId}`)
        return { success: true }
    } catch (error) {
        console.error('Failed to toggle chat lock:', error)
        return { success: false, error: 'Failed to update chat lock status' }
    }
}

export async function getChatLockStatus(sessionId: string) {
    const supabase = await createClient()

    const { data, error } = await supabase
        .from('live_sessions')
        .select('is_chat_locked')
        .eq('id', sessionId)
        .single()

    if (error) return { isLocked: false }
    return { isLocked: data.is_chat_locked || false }
}
