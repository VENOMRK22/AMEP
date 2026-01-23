import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import {
    BookOpen, Brain, Flame, Star, Trophy, Clock,
    CheckCircle, PlayCircle, Sparkles, Zap
} from "lucide-react"
import { getStudentHomework, getStudentStreak, getAvailableTopics } from "@/app/actions/homework-actions"
import { cn } from "@/lib/utils"
import Link from "next/link"

export default async function AssignmentsPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) redirect("/login")

    const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()

    if (profile?.role !== 'student') {
        redirect('/dashboard')
    }

    // Fetch data
    const [homework, streak, topics] = await Promise.all([
        getStudentHomework(user.id),
        getStudentStreak(user.id),
        getAvailableTopics(user.id)
    ])

    const pendingHomework = homework.filter(h => h.status === 'pending')
    const inProgressHomework = homework.filter(h => h.status === 'in_progress')
    const completedHomework = homework.filter(h => h.status === 'completed')

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="bg-gradient-to-r from-orange-600 to-amber-600 rounded-2xl p-8 text-white shadow-xl relative overflow-hidden">
                <div className="relative z-10">
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="flex items-center gap-3 mb-2">
                                <Sparkles className="w-8 h-8" />
                                <h1 className="text-3xl font-bold">Smart Homework</h1>
                            </div>
                            <p className="text-orange-100 max-w-xl">
                                AI-powered practice adapted to your learning level. Complete daily to build your streak!
                            </p>
                        </div>
                        {/* Streak Badge */}
                        <div className="hidden md:flex items-center gap-4">
                            <div className="text-center bg-white/20 rounded-xl px-6 py-3 backdrop-blur">
                                <div className="flex items-center gap-2 justify-center">
                                    <Flame className="w-6 h-6 text-yellow-300" />
                                    <span className="text-3xl font-bold">{streak.current_streak}</span>
                                </div>
                                <p className="text-xs text-orange-100">Day Streak</p>
                            </div>
                            <div className="text-center bg-white/20 rounded-xl px-6 py-3 backdrop-blur">
                                <div className="flex items-center gap-2 justify-center">
                                    <Zap className="w-6 h-6 text-yellow-300" />
                                    <span className="text-3xl font-bold">{streak.total_xp}</span>
                                </div>
                                <p className="text-xs text-orange-100">Total XP</p>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="absolute right-0 top-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
            </div>

            {/* Mobile Streak Stats */}
            <div className="grid grid-cols-3 gap-4 md:hidden">
                <Card className="border-orange-200 bg-orange-50">
                    <CardContent className="p-4 text-center">
                        <Flame className="w-6 h-6 mx-auto text-orange-500" />
                        <p className="text-2xl font-bold text-orange-600">{streak.current_streak}</p>
                        <p className="text-xs text-orange-400">Streak</p>
                    </CardContent>
                </Card>
                <Card className="border-amber-200 bg-amber-50">
                    <CardContent className="p-4 text-center">
                        <Trophy className="w-6 h-6 mx-auto text-amber-500" />
                        <p className="text-2xl font-bold text-amber-600">{streak.longest_streak}</p>
                        <p className="text-xs text-amber-400">Best</p>
                    </CardContent>
                </Card>
                <Card className="border-yellow-200 bg-yellow-50">
                    <CardContent className="p-4 text-center">
                        <Zap className="w-6 h-6 mx-auto text-yellow-500" />
                        <p className="text-2xl font-bold text-yellow-600">{streak.total_xp}</p>
                        <p className="text-xs text-yellow-400">XP</p>
                    </CardContent>
                </Card>
            </div>

            {/* In Progress Homework */}
            {inProgressHomework.length > 0 && (
                <section>
                    <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                        <PlayCircle className="w-5 h-5 text-orange-500" />
                        Continue Where You Left Off
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {inProgressHomework.map((hw) => (
                            <HomeworkCard key={hw.id} homework={hw} variant="in_progress" />
                        ))}
                    </div>
                </section>
            )}

            {/* Pending Homework */}
            {pendingHomework.length > 0 && (
                <section>
                    <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                        <Clock className="w-5 h-5 text-blue-500" />
                        Ready to Start
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {pendingHomework.map((hw) => (
                            <HomeworkCard key={hw.id} homework={hw} variant="pending" />
                        ))}
                    </div>
                </section>
            )}

            {/* Start New Practice */}
            <section>
                <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <Brain className="w-5 h-5 text-indigo-500" />
                    Start New Smart Practice
                </h2>
                <Card className="border-gray-100">
                    <CardContent className="p-6">
                        {topics.length === 0 ? (
                            <div className="text-center py-8 text-gray-400">
                                <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-50" />
                                <p>No topics available yet. Join a class to get started!</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {topics.map((subject: any) => (
                                    <div key={subject.id}>
                                        <h3 className="font-medium text-gray-700 mb-2">{subject.name}</h3>
                                        <div className="flex flex-wrap gap-2">
                                            {subject.lessons?.map((lesson: any) => (
                                                <Link
                                                    key={lesson.id}
                                                    href={`/dashboard/assignments/generate?lessonId=${lesson.id}`}
                                                >
                                                    <Button variant="outline" size="sm" className="gap-2">
                                                        <Sparkles className="w-3 h-3" />
                                                        {lesson.name}
                                                    </Button>
                                                </Link>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </section>

            {/* Completed Homework */}
            {completedHomework.length > 0 && (
                <section>
                    <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                        <CheckCircle className="w-5 h-5 text-green-500" />
                        Completed ({completedHomework.length})
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {completedHomework.slice(0, 6).map((hw) => (
                            <HomeworkCard key={hw.id} homework={hw} variant="completed" />
                        ))}
                    </div>
                </section>
            )}
        </div>
    )
}

function HomeworkCard({ homework, variant }: { homework: any, variant: 'pending' | 'in_progress' | 'completed' }) {
    const progress = (homework.answered_count / homework.total_questions) * 100
    const score = homework.answered_count > 0
        ? Math.round((homework.correct_count / homework.answered_count) * 100)
        : 0

    const variantStyles = {
        pending: 'border-gray-200 hover:border-blue-300 hover:shadow-md',
        in_progress: 'border-orange-200 bg-orange-50/50 hover:shadow-md',
        completed: 'border-green-200 bg-green-50/30'
    }

    return (
        <Link href={`/dashboard/assignments/homework/${homework.id}`}>
            <Card className={cn("transition-all cursor-pointer", variantStyles[variant])}>
                <CardContent className="p-4">
                    <div className="flex justify-between items-start mb-3">
                        <div>
                            <h3 className="font-semibold text-gray-800 line-clamp-1">{homework.title}</h3>
                            <p className="text-xs text-gray-400 mt-1">
                                {(homework.topic_lesson as any)?.name}
                            </p>
                        </div>
                        {variant === 'completed' && (
                            <Badge
                                className={cn(
                                    "text-xs",
                                    score >= 80 ? "bg-green-100 text-green-700" :
                                        score >= 60 ? "bg-yellow-100 text-yellow-700" :
                                            "bg-red-100 text-red-700"
                                )}
                            >
                                {score}%
                            </Badge>
                        )}
                        {variant === 'in_progress' && (
                            <Badge className="bg-orange-100 text-orange-700 text-xs">
                                {homework.answered_count}/{homework.total_questions}
                            </Badge>
                        )}
                    </div>

                    {variant !== 'pending' && (
                        <div className="space-y-2">
                            <Progress
                                value={progress}
                                className={cn(
                                    "h-2",
                                    variant === 'completed' ? "[&>div]:bg-green-500" : "[&>div]:bg-orange-500"
                                )}
                            />
                            <div className="flex justify-between text-xs text-gray-500">
                                <span>{homework.answered_count} answered</span>
                                <span>{homework.correct_count} correct</span>
                            </div>
                        </div>
                    )}

                    {variant === 'pending' && (
                        <div className="flex items-center gap-2 mt-3 text-sm text-blue-600">
                            <PlayCircle className="w-4 h-4" />
                            <span>Start Practice</span>
                        </div>
                    )}

                    {variant === 'completed' && homework.xp_earned > 0 && (
                        <div className="flex items-center gap-1 mt-2 text-sm text-amber-600">
                            <Star className="w-4 h-4 fill-amber-400" />
                            <span>+{homework.xp_earned} XP</span>
                        </div>
                    )}
                </CardContent>
            </Card>
        </Link>
    )
}
