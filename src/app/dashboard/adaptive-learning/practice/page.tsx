import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { PracticeSession } from "@/components/adaptive-learning/practice-session"
import { getNextQuestion } from "@/app/actions/adaptive-learning-actions"
import Link from "next/link"
import { ArrowLeft, Lock } from "lucide-react"
import { checkPrerequisites } from "@/lib/prerequisite-validator"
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

    // Check Prerequisites
    const accessCheck = await checkPrerequisites(user.id, lessonId)
    
    if (!accessCheck.canAccess) {
        return (
            <div className="min-h-screen grid place-items-center bg-gray-50 p-4">
                <div className="max-w-md w-full bg-white p-8 rounded-xl shadow-lg text-center">
                    <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
                        <Lock className="w-8 h-8 text-red-600" />
                    </div>
                    <h1 className="text-2xl font-bold text-gray-900 mb-2">Lesson Locked</h1>
                    <p className="text-gray-500 mb-6">
                        You need to master the following prerequisites before accessing this lesson:
                    </p>
                    <div className="bg-red-50 text-red-700 p-4 rounded-lg mb-6 text-sm text-left space-y-2">
                        {accessCheck.missingPrereqs.map((p, i) => (
                            <div key={i} className="flex justify-between font-medium">
                                <span>{p.lessonName}</span>
                                <span>{Math.round(p.currentScore)} / {p.requiredScore}%</span>
                            </div>
                        ))}
                    </div>
                    <Link href="/dashboard/adaptive-learning">
                        <Button className="w-full">
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Back to Learning Path
                        </Button>
                    </Link>
                </div>
            </div>
        )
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
