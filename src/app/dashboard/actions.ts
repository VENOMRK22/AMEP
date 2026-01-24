'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function startLiveSession(classId: string, subject: string) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) throw new Error('Not authenticated')

    // Check if there's already an active session for this teacher
    const { data: existingSession } = await supabase
        .from('live_sessions')
        .select('id')
        .eq('teacher_id', user.id)
        .eq('status', 'active')
        .maybeSingle()

    if (existingSession) {
        // Session already exists, redirect to it instead of creating new
        console.log('[startLiveSession] Existing active session found:', existingSession.id)
        revalidatePath('/dashboard')
        redirect(`/dashboard/live-sessions/${existingSession.id}`)
    }

    // Generate a unique session code
    const sessionCode = Math.random().toString(36).substring(7).toUpperCase()

    const { data, error } = await supabase
        .from('live_sessions')
        .insert({
            teacher_id: user.id,
            class_id: classId,
            subject,
            session_code: sessionCode,
            status: 'active'
        })
        .select()
        .single()

    if (error) {
        console.error('Error starting session:', error)
        throw new Error('Failed to start session')
    }

    revalidatePath('/dashboard')
    redirect(`/dashboard/live-sessions/${data.id}`)
}

export async function endLiveSession(sessionId: string) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) throw new Error('Not authenticated')

    const { error } = await supabase
        .from('live_sessions')
        .update({ status: 'ended' })
        .eq('id', sessionId)
        .eq('teacher_id', user.id) // Security check

    if (error) {
        console.error('Error ending session:', error)
        throw new Error('Failed to end session')
    }

    revalidatePath('/dashboard')
    revalidatePath(`/dashboard/live-sessions/${sessionId}`)
}

export async function getActiveSessionForClass(classId: string) {
    const supabase = await createClient()

    // This is used by the student component to check for active sessions
    const { data } = await supabase
        .from('live_sessions')
        .select('id, subject, teacher_id')
        .eq('class_id', classId)
        .eq('status', 'active')
        .single()

    return data
}

export async function getClassSubjects(classId: string) {
    const supabase = await createClient()

    // First, try to get subjects from the class timetable (has direct class_id)
    const { data: timetableData } = await supabase
        .from('class_timetable')
        .select('subject')
        .eq('class_id', classId)

    if (timetableData && timetableData.length > 0) {
        // Return unique subjects from timetable
        const subjects = Array.from(new Set(timetableData.map(d => d.subject)))
        return subjects
    }

    // If no timetable, try to get class standard and fetch from curriculum
    const { data: classData } = await supabase
        .from('classes')
        .select('standard')
        .eq('id', classId)
        .single()

    if (classData?.standard) {
        const { data: curriculumData } = await supabase
            .from('curriculum')
            .select('subject')
            .eq('standard', classData.standard)

        if (curriculumData && curriculumData.length > 0) {
            const subjects = Array.from(new Set(curriculumData.map(d => d.subject)))
            return subjects
        }
    }

    // Fallback: Return common subjects if nothing found
    return ['Mathematics', 'Science', 'English', 'Social Science', 'Hindi', 'Marathi']
}
