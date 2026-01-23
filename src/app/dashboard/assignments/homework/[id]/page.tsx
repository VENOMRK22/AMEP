import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { getHomeworkDetails } from "@/app/actions/homework-actions"
import { HomeworkSession } from "@/components/homework/homework-session"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"

interface PageProps {
    params: { id: string }
}

export default async function HomeworkPage({ params }: PageProps) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) redirect("/login")

    const { id } = await params
    const homework = await getHomeworkDetails(id)

    if (!homework) {
        redirect('/dashboard/assignments')
    }

    // Check if user owns this homework
    if (homework.student_id !== user.id) {
        redirect('/dashboard/assignments')
    }

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-3xl mx-auto px-4">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <Link href="/dashboard/assignments">
                        <Button variant="outline" size="sm" className="gap-2">
                            <ArrowLeft className="h-4 w-4" />
                            Back
                        </Button>
                    </Link>
                    <div className="text-right">
                        <h1 className="text-xl font-bold text-gray-800">{homework.title}</h1>
                        <p className="text-sm text-gray-500">
                            {homework.answered_count}/{homework.total_questions} completed
                        </p>
                    </div>
                </div>

                {/* Session Component */}
                <HomeworkSession
                    homework={homework}
                    questions={homework.questions}
                />
            </div>
        </div>
    )
}
