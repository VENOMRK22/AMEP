import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { LiveHeatmap } from "@/components/adaptive-learning/live-heatmap"

export default async function LiveAnalyticsPage() {
    const supabase = await createClient()

    // 1. Auth Check (Teacher Role)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect("/login")

    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
    if (profile?.role !== 'teacher') {
        return <div className="p-8 text-red-500">Access Restricted: Teachers Only</div>
    }

    // 2. Fetch Data for the Heatmap
    // Assumption: Teacher teaches a specific Class/Standard. 
    // For MVP demo, lets fetch ALL students and ALL lessons in 10th Standard English Medium 
    // (Or hardcode 10th/English since we setup that data).

    // Fetch generic 10th Grade context for demo 
    // (In real app, we'd fetch the teacher's assigned class)
    const standardName = '10th'
    const mediumName = 'english'

    // Fetch Lessons (Columns)
    const { data: lessons } = await supabase
        .from('lessons')
        .select('id, name, sequence')
        .eq('subject_id.standards.name', standardName) // Nested filtering might be tricky without explicit join or known IDs
    // Simplified: Fetch IDs first or just fetch all lessons for Subject 'Science' in 10th?
    // Let's grab just Science lessons for a clearer "Topic Heatmap" (too many columns otherwise)

    // Better: Retrieve "Science" subject ID first
    const { data: scienceSubject } = await supabase
        .from('subjects')
        .select('id')
        .eq('name', 'Science and Technology') // Adjust name if needed based on seed
        // .eq('standards.name', standardName) 
        .single()

    // If exact name varies, lets just fetch ALL lessons for standard (might be huge).
    // Let's filter by Standard directly if we can join.
    // Efficient Hack: Just fetch first 20 lessons of Standard 10th Science to show the UI Concept.

    // New query relying on seed data knowledge:
    // Fetch lessons where subject linked to '10th' standard.
    // Supabase recursive query:
    const { data: demoLessons } = await supabase
        .from('lessons')
        .select(`
            id, name, sequence,
            subjects!inner(
                standards!inner(name)
            )
        `)
        .eq('subjects.standards.name', standardName)
        .eq('subjects.medium', mediumName)
        .limit(20) // Limit columns for visual sanity in demo
        .order('sequence')

    const lessonList = demoLessons?.map(l => ({
        id: l.id,
        name: l.name,
        sequence: l.sequence
    })) || []

    // Fetch Students (Rows)
    // Fetch students in 10th grade
    const { data: students } = await supabase
        .from('profiles')
        .select('id, full_name, roll_number')
        .eq('role', 'student')
        .eq('standard', standardName) // Assuming standard naming matches
        .order('roll_number')
        .limit(30) // Limit rows for performance

    // Fetch Initial Mastery Scores (The Grid Data)
    // We want records for these students and these lessons
    // If students or lessons empty, skip
    let initialMastery: any[] = []

    if (students && students.length > 0 && lessonList.length > 0) {
        const studentIds = students.map(s => s.id)
        const lessonIds = lessonList.map(l => l.id)

        const { data: mastery } = await supabase
            .from('student_mastery')
            .select('student_id, lesson_id, current_mastery_score')
            .in('student_id', studentIds)
            .in('lesson_id', lessonIds)

        initialMastery = mastery || []
    }

    return (
        <div className="p-6 max-w-[1600px] mx-auto space-y-8">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold tracking-tight text-gray-900">Live Analytics Cockpit</h1>
                <div className="flex items-center gap-2">
                    <span className="h-3 w-3 bg-red-500 rounded-full animate-pulse"></span>
                    <span className="text-sm font-medium text-gray-600">Live Connection Active</span>
                </div>
            </div>

            <LiveHeatmap
                students={students || []}
                lessons={lessonList}
                initialMastery={initialMastery}
            />
        </div>
    )
}
