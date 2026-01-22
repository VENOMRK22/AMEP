import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { PracticeSession } from "@/components/adaptive-learning/practice-session"
import { getNextQuestion } from "@/app/actions/adaptive-learning-actions"

interface PageProps {
    searchParams: {
        lessonId?: string
    }
}

export default async function PracticePage({ searchParams }: any) {
    // Awaiting searchParams as per Next.js 15+ changes if needed, but standard prop works for now
    const params = await searchParams;
    const lessonId = params?.lessonId ? parseInt(params.lessonId) : null

    if (!lessonId) return <div>Invalid Lesson</div>

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect("/login")
    }

    // Fetch Initial Question using the Engine (triggers AI if DB empty)
    // We try to get one immediately server-side

    let initialQuestion = null
    let initialMastery = 0

    const result = await getNextQuestion(user.id, lessonId)

    if (result.status === 'OK') {
        initialQuestion = result.question
        initialMastery = result.masteryScore || 0
    } else {
        console.error("Failed to fetch initial question:", result.message)
    }

    // Pass to Client Component
    return (
        <div className="min-h-screen bg-gray-50 py-12">
            <div className="text-center mb-8">
                <h1 className="text-2xl font-bold text-gray-900">Focus Mode</h1>
                <p className="text-gray-500">Practice Session</p>
            </div>

            <PracticeSession
                studentId={user.id}
                lessonId={lessonId}
                initialQuestion={initialQuestion}
                initialMastery={initialMastery}
            />
        </div>
    )
}
