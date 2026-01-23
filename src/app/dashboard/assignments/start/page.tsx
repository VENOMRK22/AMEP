import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
    BookOpen, RefreshCw, Wrench, Sparkles, ArrowRight,
    Brain, Target, Clock, Loader2
} from "lucide-react"
import Link from "next/link"
import { StartHomeworkButton } from "@/components/homework/start-homework-button"

export default async function StartHomeworkPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) redirect("/login")

    // Get student's mastery data to determine topics
    const { data: masteryData } = await supabase
        .from('student_mastery')
        .select(`
            lesson_id,
            current_mastery_score,
            last_practiced_at,
            lessons(id, name, subjects(name))
        `)
        .eq('student_id', user.id)
        .order('current_mastery_score', { ascending: true })

    // Determine the 3 topics for the 60-30-10 rule

    // 1. CURRENT TOPIC: Weakest area OR next topic progression
    let weakestTopic = masteryData?.find(m => m.current_mastery_score < 70)

    // SMART PROGRESSION LOGIC:
    // If even the "weakest" topic is well-understood (>70%) or if we don't have a weak topic,
    // we should Advance to the NEXT logical lesson.
    // This prevents students from getting stuck on the same "mastered" topics.

    let nextLessonToLearn = null
    const latestPracticed = masteryData?.[masteryData.length - 1] // Assuming ordered by mastery/date

    if (!weakestTopic && latestPracticed && latestPracticed.current_mastery_score >= 70) {
        // Find the lesson immediately following the latest practiced one
        const { data: nextLesson } = await supabase
            .from('lessons')
            .select('id, name, subjects(name)')
            .gt('id', latestPracticed.lesson_id) // Simple ID progression for now
            .eq('subject_id', (latestPracticed.lessons as any)?.subjects?.id) // Keep same subject
            .order('id', { ascending: true })
            .limit(1)
            .single()

        if (nextLesson) {
            nextLessonToLearn = nextLesson
        }
    }

    // 2. REVIEW TOPIC: High mastery but not practiced in 14+ days
    const fourteenDaysAgo = new Date()
    fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14)
    const reviewTopic = masteryData?.find(m =>
        m.current_mastery_score >= 70 &&
        m.last_practiced_at &&
        new Date(m.last_practiced_at) < fourteenDaysAgo
    )

    // 3. REMEDIAL: For now, show a foundational topic
    // In real use, this would come from prerequisite mapping
    const remedialTopic = masteryData?.find(m =>
        m.lesson_id !== weakestTopic?.lesson_id &&
        m.lesson_id !== reviewTopic?.lesson_id &&
        m.current_mastery_score < 50
    )

    // If no mastery data, get a random lesson from student's class
    let fallbackLesson = null
    if (!weakestTopic) {
        const { data: membership } = await supabase
            .from('class_members')
            .select('classes(standard)')
            .eq('user_id', user.id)
            .eq('role', 'student')
            .single()

        if (membership) {
            const { data: randomLesson } = await supabase
                .from('lessons')
                .select('id, name, subjects(name)')
                .limit(1)
                .single()

            fallbackLesson = randomLesson
        }
    }

    const currentTopicId = nextLessonToLearn?.id || weakestTopic?.lesson_id || fallbackLesson?.id || masteryData?.[0]?.lesson_id
    const currentTopicName = nextLessonToLearn?.name || (weakestTopic?.lessons as any)?.name || fallbackLesson?.name || (masteryData?.[0]?.lessons as any)?.name || "Today's Topic"
    const currentSubject = (nextLessonToLearn?.subjects as any)?.name || (weakestTopic?.lessons as any)?.subjects?.name || (fallbackLesson?.subjects as any)?.name || "General"

    return (
        <div className="max-w-xl mx-auto py-12 px-4">
            {/* Header */}
            <div className="text-center mb-8">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center mx-auto mb-4 shadow-lg">
                    <Sparkles className="w-10 h-10 text-white" />
                </div>
                <h1 className="text-2xl font-bold text-gray-800 mb-2">Today's Smart Homework</h1>
                <p className="text-gray-500">Personalized questions based on your progress</p>
            </div>

            {/* Topics Breakdown Card */}
            <Card className="border-2 border-indigo-100 mb-6 overflow-hidden">
                <div className="bg-gradient-to-r from-indigo-50 to-purple-50 px-6 py-4 border-b border-indigo-100">
                    <h2 className="font-semibold text-indigo-800 flex items-center gap-2">
                        <Target className="w-5 h-5" />
                        What You'll Practice
                    </h2>
                </div>
                <CardContent className="p-0">
                    {/* Current Topic - 60% */}
                    <div className="p-4 border-b border-gray-100 flex items-start gap-4">
                        <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center shrink-0">
                            <BookOpen className="w-6 h-6 text-blue-600" />
                        </div>
                        <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                                <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                                    6 Questions
                                </span>
                                <span className="text-xs text-gray-400">Current Focus</span>
                            </div>
                            <p className="font-semibold text-gray-800">{currentTopicName}</p>
                            <p className="text-sm text-gray-500">{currentSubject}</p>
                        </div>
                    </div>

                    {/* Review Topic - 30% */}
                    <div className="p-4 border-b border-gray-100 flex items-start gap-4">
                        <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center shrink-0">
                            <RefreshCw className="w-6 h-6 text-purple-600" />
                        </div>
                        <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                                <span className="text-xs font-medium text-purple-600 bg-purple-50 px-2 py-0.5 rounded">
                                    3 Questions
                                </span>
                                <span className="text-xs text-gray-400">Review</span>
                            </div>
                            <p className="font-semibold text-gray-800">
                                {reviewTopic ? (reviewTopic.lessons as any)?.name : "Spaced Repetition"}
                            </p>
                            <p className="text-sm text-gray-500">
                                {reviewTopic
                                    ? `Last practiced ${formatDaysAgo(new Date(reviewTopic.last_practiced_at))}`
                                    : "Reinforcing past learning"
                                }
                            </p>
                        </div>
                    </div>

                    {/* Remedial Topic - 10% */}
                    <div className="p-4 flex items-start gap-4">
                        <div className="w-12 h-12 rounded-xl bg-orange-100 flex items-center justify-center shrink-0">
                            <Wrench className="w-6 h-6 text-orange-600" />
                        </div>
                        <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                                <span className="text-xs font-medium text-orange-600 bg-orange-50 px-2 py-0.5 rounded">
                                    1 Question
                                </span>
                                <span className="text-xs text-gray-400">Foundation</span>
                            </div>
                            <p className="font-semibold text-gray-800">
                                {remedialTopic ? (remedialTopic.lessons as any)?.name : "Core Concepts"}
                            </p>
                            <p className="text-sm text-gray-500">Strengthening prerequisites</p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Time Estimate */}
            <div className="flex items-center justify-center gap-2 text-gray-500 mb-6">
                <Clock className="w-4 h-4" />
                <span className="text-sm">Estimated time: 10-15 minutes</span>
            </div>

            {/* Start Button */}
            <StartHomeworkButton
                studentId={user.id}
                lessonId={currentTopicId || 1}
            />

            {/* Back Link */}
            <div className="text-center mt-4">
                <Link href="/dashboard/assignments" className="text-sm text-gray-400 hover:text-gray-600">
                    ← Go back
                </Link>
            </div>
        </div>
    )
}

function formatDaysAgo(date: Date): string {
    const now = new Date()
    const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24))

    if (diffDays < 7) return `${diffDays} days ago`
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`
    return `${Math.floor(diffDays / 30)} months ago`
}
