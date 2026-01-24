import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { PracticeSession } from "@/components/adaptive-learning/practice-session"
import { getNextQuestion } from "@/app/actions/adaptive-learning-actions"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"

export const dynamic = 'force-dynamic'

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
        initialQuestion = result.question || null
        initialMastery = result.masteryScore || 0
    } else {
        console.error("Failed to fetch initial question:", result.message)
    }

    // Pass to Client Component
    return (
        <div className="min-h-screen bg-gray-50 py-12">
            <div className="relative text-center mb-8">
                <Link href="/dashboard/adaptive-learning" className="absolute left-4 top-1/2 -translate-y-1/2">
                    <Button variant="outline" size="sm" className="gap-2">
                        <ArrowLeft className="h-4 w-4" />
                        Leave
                    </Button>
                </Link>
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
