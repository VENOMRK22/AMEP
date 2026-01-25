import { createClient } from '@/lib/supabase/server'

export interface MissingPrerequisite {
    lessonId: number
    lessonName: string
    requiredScore: number
    currentScore: number
}

/**
 * Checks if a student satisfies all prerequisites for a specific lesson.
 * 
 * @param studentId The ID of the student
 * @param lessonId The ID of the target lesson
 * @returns Object indicating access status and any missing prerequisites
 */
export async function checkPrerequisites(
    studentId: string,
    lessonId: number
): Promise<{ canAccess: boolean, missingPrereqs: MissingPrerequisite[] }> {
    const supabase = await createClient()

    // 1. Get all prerequisites for this lesson
    const { data: prereqs, error } = await supabase
        .from('lesson_prerequisites')
        .select(`
            prerequisite_lesson_id,
            required_mastery_threshold,
            lessons:prerequisite_lesson_id (
                name
            )
        `)
        .eq('lesson_id', lessonId)

    if (error) {
        console.error('Error fetching prerequisites:', error)
        return { canAccess: true, missingPrereqs: [] } // Fail open if DB error
    }

    if (!prereqs || prereqs.length === 0) {
        return { canAccess: true, missingPrereqs: [] }
    }

    // 2. Check student's mastery of each prerequisite
    // We can do this in parallel or with a single query using 'in' if optimized, 
    // but a loop is clearer for MVP logic with score checking.
    // Optimization: Fetch all needed masteries in one go.

    const lessonIds = prereqs.map((p: { prerequisite_lesson_id: number }) => p.prerequisite_lesson_id)

    const { data: masteries } = await supabase
        .from('student_mastery')
        .select('lesson_id, current_mastery_score')
        .eq('student_id', studentId)
        .in('lesson_id', lessonIds)

    const masteryMap = new Map(
        (masteries || []).map((m: { lesson_id: number; current_mastery_score: number }) => [m.lesson_id, m.current_mastery_score])
    )
    const missingPrereqs: MissingPrerequisite[] = []

    for (const prereq of prereqs) {
        const currentScore = masteryMap.get(prereq.prerequisite_lesson_id) || 0
        // Type safe access to joined data
        const lessonName = prereq.lessons && !Array.isArray(prereq.lessons) ? prereq.lessons.name : `Lesson ${prereq.prerequisite_lesson_id}`

        if (currentScore < prereq.required_mastery_threshold) {
            missingPrereqs.push({
                lessonId: prereq.prerequisite_lesson_id,
                lessonName: lessonName,
                requiredScore: prereq.required_mastery_threshold,
                currentScore
            })
        }
    }

    return {
        canAccess: missingPrereqs.length === 0,
        missingPrereqs
    }
}
