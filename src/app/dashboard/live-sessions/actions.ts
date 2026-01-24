'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function updateSentiment(sessionId: string, sentiment: 'green' | 'yellow' | 'red') {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) throw new Error('Not authenticated')

    const { error } = await supabase
        .from('live_session_signals')
        .upsert({
            session_id: sessionId,
            user_id: user.id,
            sentiment,
            sentiment_updated_at: new Date().toISOString()
        }, {
            onConflict: 'session_id,user_id'
        })

    if (error) {
        console.error('Error updating sentiment:', error)
        throw new Error('Failed to update sentiment')
    }
}

export async function sendHeartbeat(sessionId: string, isFocused: boolean) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) throw new Error('Not authenticated')

    const { error } = await supabase
        .from('live_session_signals')
        .upsert({
            session_id: sessionId,
            user_id: user.id,
            is_focused: isFocused,
            last_heartbeat_at: new Date().toISOString()
        }, {
            onConflict: 'session_id,user_id'
        })

    if (error) {
        console.error('Error sending heartbeat:', error)
        // Don't throw for heartbeat to avoid spamming errors
    }
}

export async function getClassPulse(sessionId: string) {
    const supabase = await createClient()

    // 1. Get Session Info (Teacher ID)
    const { data: sessionData } = await supabase
        .from('live_sessions')
        .select('teacher_id')
        .eq('id', sessionId)
        .single()

    // 2. Fetch all student signals
    const { data: signals } = await supabase
        .from('live_session_signals')
        .select('*')
        .eq('session_id', sessionId)

    if (!signals || signals.length === 0) {
        return { score: 0, confidence: 'low', activeStudents: 0 }
    }

    // Constants
    const now = new Date()
    const DECAY_MS = 5 * 60 * 1000 // 5 mins
    const ACTIVE_MS = 2 * 60 * 1000 // 2 mins (Stricter)

    // Mode Detection (Dynamic Weights)
    const WEIGHTS = {
        SENTIMENT: 0.7,
        ATTENTION: 0.3
    }

    // Aggregators
    let totalScore = 0
    let studentCount = 0
    let activeUserCount = 0

    // 3. Process each signal
    for (const signal of signals) {
        // Exclude Teacher
        if (signal.user_id === sessionData?.teacher_id) continue

        // A. Determine Sentiment Score (0-100)
        let sentimentScore = 70 // Default Neutral
        const sentimentAge = now.getTime() - new Date(signal.sentiment_updated_at).getTime()
        const isSentimentFresh = sentimentAge <= DECAY_MS

        if (isSentimentFresh) {
            if (signal.sentiment === 'green') sentimentScore = 100
            else if (signal.sentiment === 'yellow') sentimentScore = 50
            else if (signal.sentiment === 'red') sentimentScore = 0
        } else {
            // Signal Decayed -> Drift to Neutral
            sentimentScore = 70
        }

        // B. Determine Attention Score (0 or 100)
        let attentionScore = 0
        const heartbeatAge = now.getTime() - new Date(signal.last_heartbeat_at).getTime()
        const isRecent = heartbeatAge <= ACTIVE_MS

        // Only give attention points if recently active AND claimed focus
        if (signal.is_focused && isRecent) {
            attentionScore = 100
        }

        // C. Calculate Weighted Average
        // Formula: (Sent * 0.7) + (Attn * 0.3)
        const finalStudentScore = (sentimentScore * WEIGHTS.SENTIMENT) + (attentionScore * WEIGHTS.ATTENTION)

        // Accumulate
        totalScore += finalStudentScore
        studentCount++
        if (isRecent) activeUserCount++

        // Debug Log
        // console.log(`[Pulse] User: ${signal.user_id.slice(0,4)}... | Sent: ${sentimentScore} | Attn: ${attentionScore} | Final: ${finalStudentScore}`)
    }

    // 4. Final Aggregation
    const classAverage = studentCount > 0 ? Math.round(totalScore / studentCount) : 0
    const confidence = activeUserCount >= 5 ? 'high' : 'low'

    return {
        score: classAverage,
        confidence,
        activeStudents: activeUserCount
    }
}
