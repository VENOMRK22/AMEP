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

    // Also record as an interaction for attendance
    await recordInteraction(sessionId)
}

// ... (existing code top)

export async function sendHeartbeat(sessionId: string, isFocused: boolean) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) throw new Error('Not authenticated')

    // 1. Update Signals (Original Logic)
    const { error: signalError } = await supabase
        .from('live_session_signals')
        .upsert({
            session_id: sessionId,
            user_id: user.id,
            is_focused: isFocused,
            last_heartbeat_at: new Date().toISOString()
        }, {
            onConflict: 'session_id,user_id'
        })

    if (signalError) console.error('Error sending heartbeat signal:', signalError)

    // 2. Update Attendance Log (New Logic)
    // Only count active time if window is focused
    if (isFocused) {
        // We assume heartbeat runs every 30s. So roughly add 0.5 mins.
        // To be safer, we could calculate diff from last_active_at, but simplistic increment is fine for MVP.
        const { error: logError } = await supabase.rpc('increment_active_time', {
            p_session_id: sessionId,
            p_student_id: user.id,
            p_minutes: 0.5
        })

        // Fallback if RPC doesn't exist (Manual Upsert)
        if (logError) {
            // Fetch current log
            const { data: currentLog } = await supabase
                .from('session_attendance_logs')
                .select('total_active_minutes')
                .eq('session_id', sessionId)
                .eq('student_id', user.id)
                .single()

            const currentMinutes = currentLog?.total_active_minutes || 0

            await supabase
                .from('session_attendance_logs')
                .upsert({
                    session_id: sessionId,
                    student_id: user.id,
                    total_active_minutes: currentMinutes + 0.5,
                    last_active_at: new Date().toISOString()
                }, { onConflict: 'session_id, student_id' })
        }
    }
}

export async function recordInteraction(sessionId: string) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    // Increment interactions count
    // Using simple read-modify-write for now or RPC if optimized
    const { data: currentLog } = await supabase
        .from('session_attendance_logs')
        .select('interactions_count')
        .eq('session_id', sessionId)
        .eq('student_id', user.id)
        .single()

    const currentCount = currentLog?.interactions_count || 0

    await supabase
        .from('session_attendance_logs')
        .upsert({
            session_id: sessionId,
            student_id: user.id,
            interactions_count: currentCount + 1,
            last_active_at: new Date().toISOString() // Interaction also counts as activity
        }, { onConflict: 'session_id, student_id' })
}

export async function finalizeAttendance(sessionId: string) {
    console.log(`[Finalize] Processing for session: ${sessionId}`)
    const supabase = await createClient()

    // 1. Get Session Info & Duration
    const { data: session, error: fetchError } = await supabase
        .from('live_sessions')
        .select('created_at, class_id')
        .eq('id', sessionId)
        .single()

    if (fetchError) {
        console.error("[Finalize] Session fetch error:", fetchError)
        return { success: false, error: `Session lookup failed: ${fetchError.message}` }
    }

    if (!session) return { success: false, error: 'Session not found (null data)' }

    const startTime = new Date(session.created_at).getTime()
    const endTime = Date.now() // End is NOW
    const durationMinutes = (endTime - startTime) / 1000 / 60

    // Allow short tests for now
    if (durationMinutes < 0.1) return { success: false, error: `Session too short (${Math.round(durationMinutes * 60)}s). Min 5 mins required in prod.` }

    // 2. Fetch Full Class Roster
    const { data: classMembers, error: membersError } = await supabase
        .from('class_members')
        .select('student_id')
        .eq('class_id', session.class_id)

    if (membersError) {
        console.error("[Finalize] Class members fetch error:", membersError)
        // Fallback to logs only if roster fails
    }

    // 3. Fetch Activity Logs
    const { data: logs } = await supabase
        .from('session_attendance_logs')
        .select('*')
        .eq('session_id', sessionId)

    const logMap = new Map()
    if (logs) {
        logs.forEach(log => logMap.set(log.student_id, log))
    }

    // 4. Generate Records for EVERY Student
    const allStudentIds = new Set([
        ...(classMembers?.map(m => m.student_id) || []),
        ...(logs?.map(l => l.student_id) || [])
    ])

    const attendanceRecords = Array.from(allStudentIds).map(studentId => {
        const log = logMap.get(studentId)

        // Default values if no log (Absent)
        let activeMinutes = 0
        let interactions = 0

        if (log) {
            activeMinutes = log.total_active_minutes || 0
            interactions = log.interactions_count || 0
        }

        const activePct = Math.min(100, Math.round((activeMinutes / durationMinutes) * 100))
        const isPresent = (activePct >= 60) && (interactions >= 1)

        return {
            session_id: sessionId,
            student_id: studentId,
            date: new Date().toISOString().split('T')[0],
            status: isPresent ? 'PRESENT' : 'ABSENT',
            percentage_active: activePct,
            interactions_count: interactions
        }
    })

    // 5. Bulk Upsert Records
    const { error } = await supabase
        .from('attendance_records')
        .upsert(attendanceRecords, { onConflict: 'session_id, student_id' })

    if (error) return { success: false, error: error.message }

    return {
        success: true,
        total_students: attendanceRecords.length,
        present: attendanceRecords.filter(r => r.status === 'PRESENT').length,
        absent: attendanceRecords.filter(r => r.status === 'ABSENT').length
    }
}

export async function updateAttendanceStatus(recordId: string, status: 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED') {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) throw new Error('Not authenticated')

    // Verify teacher role (optional but good)

    const { error } = await supabase
        .from('attendance_records')
        .update({ status })
        .eq('id', recordId)

    if (error) throw new Error(error.message)
    revalidatePath('/dashboard/attendance')
    revalidatePath('/dashboard/live-sessions')
}

export async function getClassPulse(sessionId: string) {
    // ... (existing getClassPulse code)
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
