import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { generateAdaptiveHomework } from "@/app/actions/homework-actions"
import { Card, CardContent } from "@/components/ui/card"
import { Brain, Loader2, BookOpen, RefreshCw, Wrench } from "lucide-react"
import Link from "next/link"

interface PageProps {
    searchParams: { lessonId?: string }
}

export default async function GenerateHomeworkPage({ searchParams }: PageProps) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) redirect("/login")

    const params = await searchParams
    const lessonId = params?.lessonId ? parseInt(params.lessonId) : null

    if (!lessonId) {
        redirect('/dashboard/assignments')
    }

    // Get lesson name
    const { data: lesson } = await supabase
        .from('lessons')
        .select('name')
        .eq('id', lessonId)
        .single()

    // Generate the homework
    const result = await generateAdaptiveHomework(user.id, lessonId)

    if (result.status === 'ERROR') {
        return (
            <div className="min-h-[60vh] flex items-center justify-center">
                <Card className="max-w-md border-red-200">
                    <CardContent className="p-8 text-center">
                        <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
                            <Brain className="w-8 h-8 text-red-500" />
                        </div>
                        <h2 className="text-xl font-bold text-gray-800 mb-2">Generation Failed</h2>
                        <p className="text-gray-500 mb-4">{result.message}</p>
                        <Link href="/dashboard/assignments" className="text-blue-600 hover:underline">
                            ← Back to Assignments
                        </Link>
                    </CardContent>
                </Card>
            </div>
        )
    }

    // Success - redirect to the homework
    redirect(`/dashboard/assignments/homework/${result.homeworkId}`)
}
