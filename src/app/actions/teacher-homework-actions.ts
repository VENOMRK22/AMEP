"use server"

import { createClient } from "@/lib/supabase/server"

/**
 * Get homework compliance stats for a teacher's classes
 * Measures how many active students have completed homework recently
 */
export async function getHomeworkComplianceStats(teacherId: string, classId?: string) {
    const supabase = await createClient()

    // 1. Get classes for this teacher
    let classQuery = supabase
        .from('classes')
        .select('id, name')
        .eq('created_by', teacherId)

    if (classId) {
        classQuery = classQuery.eq('id', classId)
    }

    const { data: classes } = await classQuery

    if (!classes || classes.length === 0) {
        return {
            overallCompliance: 0,
            completedToday: 0,
            totalStudents: 0,
            classBreakdown: []
        }
    }

    const classIds = classes.map(c => c.id)

    // 2. Get students in these classes
    const { data: members } = await supabase
        .from('class_members')
        .select('class_id, user_id')
        .in('class_id', classIds)
        .eq('role', 'student')

    if (!members || members.length === 0) {
        return {
            overallCompliance: 0,
            completedToday: 0,
            totalStudents: 0,
            classBreakdown: []
        }
    }

    const studentIds = [...new Set(members.map(m => m.user_id))]

    // 3. Get recent homework sets for these students (last 7 days)
    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

    // Today for daily completion check
    const today = new Date().toISOString().split('T')[0]

    const { data: homeworkSets } = await supabase
        .from('homework_sets')
        .select('id, student_id, status, created_at, correct_count, total_questions')
        .in('student_id', studentIds)
        .gte('created_at', sevenDaysAgo.toISOString())

    // 4. Calculate stats
    const totalStudents = studentIds.length

    // Count students who completed homework today
    const completedTodayCount = new Set(
        homeworkSets
            ?.filter(h =>
                h.status === 'completed' &&
                h.created_at.startsWith(today)
            )
            .map(h => h.student_id)
    ).size

    // Calculate generic compliance (e.g., % of students active in last 7 days)
    const activeStudentsCount = new Set(homeworkSets?.map(h => h.student_id)).size
    const overallCompliance = Math.round((activeStudentsCount / totalStudents) * 100)

    // Per class breakdown
    const classBreakdown = classes.map(cls => {
        const classStudentIds = members
            .filter(m => m.class_id === cls.id)
            .map(m => m.user_id)

        const classTotal = classStudentIds.length
        if (classTotal === 0) return { id: cls.id, name: cls.name, compliance: 0 }

        const classActive = new Set(
            homeworkSets
                ?.filter(h => classStudentIds.includes(h.student_id))
                .map(h => h.student_id)
        ).size

        return {
            id: cls.id,
            name: cls.name,
            compliance: Math.round((classActive / classTotal) * 100)
        }
    })

    return {
        overallCompliance,
        completedToday: completedTodayCount,
        totalStudents,
        classBreakdown
    }
}

/**
 * Get recent homework activity stream
 */
export async function getRecentHomeworkActivity(teacherId: string, limit = 10) {
    const supabase = await createClient()

    // Get all students for this teacher first (to filter homeworks)
    // RLS "Teachers view student homework" handles this, but explicit filter is efficient
    // Actually, simply querying homework_sets with the RLS policy should return only relevant ones.
    // However, for performance on large tables, it's better to filter if we can.
    // Let's rely on RLS for simplicity as the policy is already JOIN-based.

    // We also need student names.
    const { data: history } = await supabase
        .from('homework_sets')
        .select(`
            id,
            student_id,
            status,
            correct_count,
            total_questions,
            completed_at,
            created_at,
            xp_earned,
            profiles:student_id (full_name, email),
            lessons:topic_lesson_id (name)
        `)
        // .eq('status', 'completed') // Maybe show in-progress too?
        .not('completed_at', 'is', null)
        .order('completed_at', { ascending: false })
        .limit(limit)

    return history?.map(h => ({
        id: h.id,
        studentName: (h.profiles as any)?.full_name || 'Unknown Student',
        topic: (h.lessons as any)?.name || 'General Practice',
        score: Math.round((h.correct_count / h.total_questions) * 100),
        completedAt: h.completed_at,
        xp: h.xp_earned
    })) || []
}

/**
 * Get students who are struggling (At Risk)
 * Defined as: Last 3 homeworks have avg score < 50%
 */
export async function getAtRiskStudents(teacherId: string) {
    const supabase = await createClient()

    // Get recent homeworks
    const { data: homeworks } = await supabase
        .from('homework_sets')
        .select(`
            student_id,
            correct_count,
            total_questions,
            created_at,
            profiles:student_id (full_name)
        `)
        .eq('status', 'completed')
        .order('created_at', { ascending: false })
        .limit(100) // Look at last 100 submissions globally for this teacher

    if (!homeworks) return []

    // Group by student
    const studentHomeworks = new Map<string, typeof homeworks>()
    homeworks.forEach(h => {
        const list = studentHomeworks.get(h.student_id) || []
        list.push(h)
        studentHomeworks.set(h.student_id, list)
    })

    const atRisk: any[] = []

    studentHomeworks.forEach((list, studentId) => {
        // Check last 3 (or fewer)
        const recent = list.slice(0, 3)
        if (recent.length === 0) return

        const avgScore = recent.reduce((sum, h) => sum + (h.correct_count / h.total_questions), 0) / recent.length

        if (avgScore < 0.5) {
            atRisk.push({
                studentId,
                name: (recent[0].profiles as any)?.full_name || 'Unknown',
                recentAvg: Math.round(avgScore * 100),
                lastActive: recent[0].created_at
            })
        }
    })

    return atRisk
}
