import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { TopicSelection } from "@/components/adaptive-learning/topic-selection"

export default async function AdaptiveLearningPage() {
    const supabase = await createClient()

    // 1. Get User
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        redirect("/login")
    }

    // 2. Fetch Profile for Standard & Medium
    const { data: profile } = await supabase
        .from('profiles')
        .select('standard, medium')
        .eq('id', user.id)
        .single()

    if (!profile || !profile.standard || !profile.medium) {
        return (
            <div className="p-6">
                <h1 className="text-2xl font-bold text-red-600">Profile Incomplete</h1>
                <p>Please ensure your profile has a Standard and Medium set.</p>
            </div>
        )
    }

    // 3. Fetch Standard ID
    const { data: standardRecord } = await supabase
        .from('standards')
        .select('id')
        .eq('name', profile.standard)
        .single()

    if (!standardRecord) {
        return (
            <div className="p-6">
                <h1 className="text-2xl font-bold text-red-600">Configuration Error</h1>
                <p>Standard &apos;{profile.standard}&apos; not found in curriculum.</p>
            </div>
        )
    }

    // 4. Fetch Subjects
    const normalizedMedium = profile.medium.toLowerCase()

    const { data: subjects, error: subjectsError } = await supabase
        .from('subjects')
        .select('id, name, sequence')
        .eq('standard_id', standardRecord.id)
        .eq('medium', normalizedMedium)
        .order('sequence')

    if (subjectsError || !subjects) {
        console.error("Error fetching subjects:", subjectsError)
        return (
            <div className="p-6">
                <h1 className="text-2xl font-bold text-red-600">Error</h1>
                <p>Failed to load subjects.</p>
            </div>
        )
    }

    if (subjects.length === 0) {
        return (
            <div className="p-6">
                <h1 className="text-2xl font-bold">No Subjects Found</h1>
                <p>No subjects found for {profile.standard} ({profile.medium} medium).</p>
            </div>
        )
    }

    // 5. Fetch Lessons & Mastery
    // We fetch lessons for ALL subjects found above
    const subjectIds = subjects.map(s => s.id)

    // Supabase join syntax to get mastery
    // RLS "Users view own mastery" ensures we only get this user's records.
    const { data: lessonsData, error: lessonsError } = await supabase
        .from('lessons')
        .select(`
            id,
            name,
            sequence,
            subject_id,
            unit_name,
            student_mastery (
                current_mastery_score
            )
        `)
        .in('subject_id', subjectIds)
        .order('sequence')

    if (lessonsError) {
        console.error("Error fetching lessons:", lessonsError)
        return (
            <div className="p-6">
                <h1 className="text-2xl font-bold text-red-600">Error</h1>
                <p>Failed to load lessons.</p>
            </div>
        )
    }

    // 6. Bulk Check Prerequisites
    // Step A: Get all prerequisites for these lessons
    const allLessonIds = lessonsData?.map((l: any) => l.id) || []
    
    const { data: prereqRules } = await supabase
        .from('lesson_prerequisites')
        .select('lesson_id, prerequisite_lesson_id, required_mastery_threshold, lessons:prerequisite_lesson_id(name)')
        .in('lesson_id', allLessonIds)

    // Step B: Get current mastery for all needed prerequisite lessons
    // (We might already have some from the main list, but prerequisites might be from previous standards/subjects not in current view, so safest to fetch)
    const neededPrereqIds = Array.from(new Set(prereqRules?.map((r: any) => r.prerequisite_lesson_id) || []))
    
    const { data: prereqMastery } = await supabase
        .from('student_mastery')
        .select('lesson_id, current_mastery_score')
        .eq('student_id', user.id)
        .in('lesson_id', neededPrereqIds)

    const masteryMap = new Map<number, number>()
    prereqMastery?.forEach((m: any) => masteryMap.set(m.lesson_id, m.current_mastery_score))

    // Process Data
    const lessonsBySubject: Record<number, any[]> = {}
    subjects.forEach(s => lessonsBySubject[s.id] = [])

    lessonsData?.forEach((lesson: any) => {
        // Mastery Score
        const masteryScore = lesson.student_mastery && lesson.student_mastery.length > 0
            ? lesson.student_mastery[0].current_mastery_score
            : 0

        // Check Lock Status
        const myPrereqs = prereqRules?.filter((r: any) => r.lesson_id === lesson.id) || []
        const missingPrereqs: string[] = []
        
        myPrereqs.forEach((rule: any) => {
            const rulesScore = rule.required_mastery_threshold || 70
            const currentPrereqScore = masteryMap.get(rule.prerequisite_lesson_id) || 0
            
            if (currentPrereqScore < rulesScore) {
                const prereqName = rule.lessons?.name || `Lesson ${rule.prerequisite_lesson_id}`
                missingPrereqs.push(`${prereqName} (Needs ${rulesScore}%)`)
            }
        })
        
        const isLocked = missingPrereqs.length > 0

        const formattedLesson = {
            id: lesson.id,
            name: lesson.name,
            sequence: lesson.sequence,
            unit_name: lesson.unit_name,
            mastery_score: masteryScore,
            isLocked,
            missingPrereqs
        }

        if (lessonsBySubject[lesson.subject_id]) {
            lessonsBySubject[lesson.subject_id].push(formattedLesson)
        }
    })

    return (
        <div className="p-6 max-w-7xl mx-auto">
            <TopicSelection
                standard={profile.standard}
                medium={profile.medium}
                subjects={subjects}
                lessonsBySubject={lessonsBySubject}
            />
        </div>
    )
}
