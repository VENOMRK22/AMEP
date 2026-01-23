"use server"

import { createClient } from "@/lib/supabase/server"

/**
 * Get list of classes for this teacher
 */
export async function getTeacherClasses(teacherId: string) {
    const supabase = await createClient()

    const { data: classes } = await supabase
        .from('classes')
        .select('id, name, standard')
        .eq('created_by', teacherId)
        .order('name')

    return classes || []
}

/**
 * Get overview stats for teacher's classes
 * @param classId - Optional: filter by specific class
 */
export async function getClassMasteryOverview(teacherId: string, classId?: string) {
    const supabase = await createClient()

    // Get classes - either specific or all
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
            totalStudents: 0,
            avgMastery: 0,
            atRiskCount: 0,
            topLesson: null,
            activeLearners: 0
        }
    }

    const classIds = classes.map(c => c.id)

    // Get students in these classes using class_members
    const { data: members } = await supabase
        .from('class_members')
        .select('user_id')
        .in('class_id', classIds)
        .eq('role', 'student')

    if (!members || members.length === 0) {
        return {
            totalStudents: 0,
            avgMastery: 0,
            atRiskCount: 0,
            topLesson: null,
            activeLearners: 0
        }
    }

    const studentIds = [...new Set(members.map(m => m.user_id))]

    // Get mastery records for these students
    const { data: masteryRecords } = await supabase
        .from('student_mastery')
        .select(`
            student_id,
            lesson_id,
            current_mastery_score,
            last_practiced_at,
            lessons(name)
        `)
        .in('student_id', studentIds)

    if (!masteryRecords || masteryRecords.length === 0) {
        return {
            totalStudents: studentIds.length,
            avgMastery: 0,
            atRiskCount: 0,
            topLesson: null,
            activeLearners: 0
        }
    }

    // Calculate stats
    const avgMastery = masteryRecords.reduce((sum, r) => sum + (r.current_mastery_score || 0), 0) / masteryRecords.length

    // Count at-risk students (avg mastery < 30%)
    const studentMasteryMap = new Map<string, number[]>()
    masteryRecords.forEach(r => {
        const scores = studentMasteryMap.get(r.student_id) || []
        scores.push(r.current_mastery_score || 0)
        studentMasteryMap.set(r.student_id, scores)
    })

    let atRiskCount = 0
    studentMasteryMap.forEach((scores) => {
        const avg = scores.reduce((a, b) => a + b, 0) / scores.length
        if (avg < 30) atRiskCount++
    })

    // Find top lesson by practice count
    const lessonCounts = new Map<string, { name: string, count: number }>()
    masteryRecords.forEach(r => {
        const lessonName = (r.lessons as any)?.name || 'Unknown'
        const current = lessonCounts.get(lessonName) || { name: lessonName, count: 0 }
        current.count++
        lessonCounts.set(lessonName, current)
    })

    let topLesson: string | null = null
    let maxCount = 0
    lessonCounts.forEach((value, key) => {
        if (value.count > maxCount) {
            maxCount = value.count
            topLesson = key
        }
    })

    // Active learners (practiced in last 7 days)
    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
    const activeLearners = new Set(
        masteryRecords
            .filter(r => r.last_practiced_at && new Date(r.last_practiced_at) > sevenDaysAgo)
            .map(r => r.student_id)
    ).size

    return {
        totalStudents: studentIds.length,
        avgMastery: Math.round(avgMastery),
        atRiskCount,
        topLesson,
        activeLearners
    }
}

/**
 * Get detailed student mastery list
 * @param classId - Optional: filter by specific class
 */
export async function getStudentMasteryList(teacherId: string, classId?: string) {
    const supabase = await createClient()

    // Get classes
    let classQuery = supabase
        .from('classes')
        .select('id')
        .eq('created_by', teacherId)

    if (classId) {
        classQuery = classQuery.eq('id', classId)
    }

    const { data: classes } = await classQuery

    if (!classes || classes.length === 0) return []

    const classIds = classes.map(c => c.id)

    // Get students in these classes with their profiles
    const { data: members } = await supabase
        .from('class_members')
        .select(`
            user_id,
            profiles(id, full_name, email)
        `)
        .in('class_id', classIds)
        .eq('role', 'student')

    if (!members || members.length === 0) return []

    // Get unique students
    const studentMap = new Map<string, any>()
    members.forEach(m => {
        if (m.profiles && !studentMap.has(m.user_id)) {
            studentMap.set(m.user_id, m.profiles)
        }
    })

    const studentIds = [...studentMap.keys()]

    // Get mastery records
    const { data: masteryRecords } = await supabase
        .from('student_mastery')
        .select('student_id, current_mastery_score, last_practiced_at')
        .in('student_id', studentIds)

    // Aggregate by student
    const studentStats = studentIds.map(studentId => {
        const profile = studentMap.get(studentId)
        const records = masteryRecords?.filter(r => r.student_id === studentId) || []

        const lessonsCount = records.length
        const avgMastery = records.length > 0
            ? Math.round(records.reduce((sum, r) => sum + (r.current_mastery_score || 0), 0) / records.length)
            : 0

        const lastActive = records.length > 0
            ? records.reduce((latest, r) => {
                const date = r.last_practiced_at ? new Date(r.last_practiced_at) : new Date(0)
                return date > latest ? date : latest
            }, new Date(0))
            : null

        let status: 'good' | 'attention' | 'at-risk' = 'good'
        if (avgMastery < 30) status = 'at-risk'
        else if (avgMastery < 60) status = 'attention'

        return {
            id: studentId,
            name: profile?.full_name || 'Unknown',
            email: profile?.email,
            lessonsCount,
            avgMastery,
            lastActive: lastActive?.toISOString() || null,
            status
        }
    })

    // Sort by status priority (at-risk first) then by mastery
    return studentStats.sort((a, b) => {
        const statusOrder = { 'at-risk': 0, 'attention': 1, 'good': 2 }
        if (statusOrder[a.status] !== statusOrder[b.status]) {
            return statusOrder[a.status] - statusOrder[b.status]
        }
        return a.avgMastery - b.avgMastery
    })
}

/**
 * Get lesson-wise mastery for heatmap
 * @param classId - Optional: filter by specific class
 */
export async function getLessonMasteryHeatmap(teacherId: string, classId?: string) {
    const supabase = await createClient()

    // Get classes
    let classQuery = supabase
        .from('classes')
        .select('id')
        .eq('created_by', teacherId)

    if (classId) {
        classQuery = classQuery.eq('id', classId)
    }

    const { data: classes } = await classQuery

    if (!classes || classes.length === 0) return { students: [], lessons: [], data: [] }

    const classIds = classes.map(c => c.id)

    // Get students
    const { data: members } = await supabase
        .from('class_members')
        .select('user_id, profiles(full_name)')
        .in('class_id', classIds)
        .eq('role', 'student')

    if (!members || members.length === 0) return { students: [], lessons: [], data: [] }

    const uniqueStudents = new Map<string, string>()
    members.forEach(m => {
        if (m.profiles && !uniqueStudents.has(m.user_id)) {
            uniqueStudents.set(m.user_id, (m.profiles as any).full_name || 'Unknown')
        }
    })

    const studentIds = [...uniqueStudents.keys()]

    // Get mastery with lesson info
    const { data: masteryRecords } = await supabase
        .from('student_mastery')
        .select('student_id, lesson_id, current_mastery_score, lessons(name)')
        .in('student_id', studentIds)

    if (!masteryRecords || masteryRecords.length === 0) {
        return {
            students: studentIds.map(id => ({ id, name: uniqueStudents.get(id) || 'Unknown' })),
            lessons: [],
            data: []
        }
    }

    // Get unique lessons
    const lessonMap = new Map<number, string>()
    masteryRecords.forEach(r => {
        if (!lessonMap.has(r.lesson_id)) {
            lessonMap.set(r.lesson_id, (r.lessons as any)?.name || `Lesson ${r.lesson_id}`)
        }
    })

    const students = studentIds.slice(0, 20).map(id => ({ id, name: uniqueStudents.get(id) || 'Unknown' })) // Limit to 20
    const lessons = [...lessonMap.entries()].slice(0, 10).map(([id, name]) => ({ id, name })) // Limit to 10

    // Build data matrix
    const data = students.map(student => {
        return lessons.map(lesson => {
            const record = masteryRecords.find(r => r.student_id === student.id && r.lesson_id === lesson.id)
            return record?.current_mastery_score || 0
        })
    })

    return { students, lessons, data }
}
