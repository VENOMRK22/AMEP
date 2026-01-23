import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import {
    BookOpen, Flame, Star, Trophy, Clock,
    CheckCircle, PlayCircle, Sparkles, Zap, Calendar, TrendingUp
} from "lucide-react"
import { getStudentHomework, getStudentStreak } from "@/app/actions/homework-actions"
import { cn } from "@/lib/utils"
import Link from "next/link"
import { TeacherHomeworkDashboard } from "@/components/dashboard/assignments/teacher-homework-dashboard"

export default async function AssignmentsPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) redirect("/login")

    const { data: profile } = await supabase
        .from('profiles')
        .select('role, full_name')
        .eq('id', user.id)
        .single()

    if (profile?.role === 'teacher') {
        return <TeacherHomeworkDashboard teacherId={user.id} />
    }

    if (profile?.role !== 'student') {
        redirect('/dashboard')
    }

    // Fetch data
    const [homework, streak] = await Promise.all([
        getStudentHomework(user.id),
        getStudentStreak(user.id)
    ])

    // Check if today's homework is already done
    const today = new Date().toISOString().split('T')[0]
    const todayHomework = homework.find(h =>
        h.created_at.split('T')[0] === today
    )
    const hasTodayHomework = todayHomework?.status === 'completed'
    const inProgressHomework = homework.find(h => h.status === 'in_progress')

    // Get completed homework for history
    const completedHomework = homework.filter(h => h.status === 'completed').slice(0, 5)

    // Calculate stats
    const totalCompleted = homework.filter(h => h.status === 'completed').length
    const avgScore = completedHomework.length > 0
        ? Math.round(completedHomework.reduce((sum, h) => sum + (h.correct_count / h.total_questions) * 100, 0) / completedHomework.length)
        : 0

    return (
        <div className="max-w-2xl mx-auto space-y-8 py-8 px-4">

            {/* Header with Streak */}
            <div className="text-center space-y-4">
                <h1 className="text-3xl font-bold text-gray-800">
                    {getGreeting()}, {profile?.full_name?.split(' ')[0] || 'Student'}!
                </h1>

                {/* Streak Display */}
                <div className="flex justify-center gap-6">
                    <div className="flex items-center gap-2 bg-orange-50 px-4 py-2 rounded-full">
                        <Flame className={cn(
                            "w-6 h-6",
                            streak.current_streak > 0 ? "text-orange-500" : "text-gray-300"
                        )} />
                        <span className="text-xl font-bold text-orange-600">{streak.current_streak}</span>
                        <span className="text-sm text-orange-400">day streak</span>
                    </div>
                    <div className="flex items-center gap-2 bg-amber-50 px-4 py-2 rounded-full">
                        <Zap className="w-6 h-6 text-amber-500" />
                        <span className="text-xl font-bold text-amber-600">{streak.total_xp}</span>
                        <span className="text-sm text-amber-400">XP</span>
                    </div>
                </div>
            </div>

            {/* Main CTA - Start Today's Homework */}
            <Card className={cn(
                "border-2 overflow-hidden",
                hasTodayHomework
                    ? "border-green-200 bg-gradient-to-br from-green-50 to-emerald-50"
                    : inProgressHomework
                        ? "border-orange-200 bg-gradient-to-br from-orange-50 to-amber-50"
                        : "border-indigo-200 bg-gradient-to-br from-indigo-50 to-purple-50"
            )}>
                <CardContent className="p-8 text-center">
                    {hasTodayHomework ? (
                        <>
                            <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                                <CheckCircle className="w-10 h-10 text-green-600" />
                            </div>
                            <h2 className="text-2xl font-bold text-green-800 mb-2">Today's Homework Done! 🎉</h2>
                            <p className="text-green-600 mb-4">Great job! Come back tomorrow to continue your streak.</p>
                            <div className="flex items-center justify-center gap-2 text-green-700">
                                <Star className="w-5 h-5 fill-green-500" />
                                <span>+{todayHomework?.xp_earned || 0} XP earned today</span>
                            </div>
                        </>
                    ) : inProgressHomework ? (
                        <>
                            <div className="w-20 h-20 rounded-full bg-orange-100 flex items-center justify-center mx-auto mb-4">
                                <PlayCircle className="w-10 h-10 text-orange-600" />
                            </div>
                            <h2 className="text-2xl font-bold text-orange-800 mb-2">Continue Your Homework</h2>
                            <p className="text-orange-600 mb-4">
                                You have {inProgressHomework.total_questions - inProgressHomework.answered_count} questions left
                            </p>
                            <Progress
                                value={(inProgressHomework.answered_count / inProgressHomework.total_questions) * 100}
                                className="h-2 mb-4 [&>div]:bg-orange-500"
                            />
                            <Link href={`/dashboard/assignments/homework/${inProgressHomework.id}`}>
                                <Button size="lg" className="bg-orange-600 hover:bg-orange-700 gap-2">
                                    <PlayCircle className="w-5 h-5" />
                                    Continue Practice
                                </Button>
                            </Link>
                        </>
                    ) : (
                        <>
                            <div className="w-20 h-20 rounded-full bg-indigo-100 flex items-center justify-center mx-auto mb-4">
                                <Sparkles className="w-10 h-10 text-indigo-600" />
                            </div>
                            <h2 className="text-2xl font-bold text-indigo-800 mb-2">Ready for Today's Practice?</h2>
                            <p className="text-indigo-600 mb-6">
                                10 smart questions adapted to your level
                            </p>
                            <Link href="/dashboard/assignments/start">
                                <Button size="lg" className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 gap-2 text-lg px-8 py-6">
                                    <BookOpen className="w-6 h-6" />
                                    Start Today's Homework
                                </Button>
                            </Link>
                        </>
                    )}
                </CardContent>
            </Card>

            {/* Stats Summary */}
            <div className="grid grid-cols-3 gap-4">
                <Card className="border-gray-100">
                    <CardContent className="p-4 text-center">
                        <Calendar className="w-6 h-6 mx-auto text-blue-500 mb-2" />
                        <p className="text-2xl font-bold text-gray-800">{totalCompleted}</p>
                        <p className="text-xs text-gray-500">Completed</p>
                    </CardContent>
                </Card>
                <Card className="border-gray-100">
                    <CardContent className="p-4 text-center">
                        <TrendingUp className="w-6 h-6 mx-auto text-green-500 mb-2" />
                        <p className="text-2xl font-bold text-gray-800">{avgScore}%</p>
                        <p className="text-xs text-gray-500">Avg Score</p>
                    </CardContent>
                </Card>
                <Card className="border-gray-100">
                    <CardContent className="p-4 text-center">
                        <Trophy className="w-6 h-6 mx-auto text-amber-500 mb-2" />
                        <p className="text-2xl font-bold text-gray-800">{streak.longest_streak}</p>
                        <p className="text-xs text-gray-500">Best Streak</p>
                    </CardContent>
                </Card>
            </div>

            {/* Recent History */}
            {completedHomework.length > 0 && (
                <div className="space-y-3">
                    <h3 className="text-lg font-semibold text-gray-700 flex items-center gap-2">
                        <Clock className="w-5 h-5 text-gray-400" />
                        Recent Practice
                    </h3>
                    <div className="space-y-2">
                        {completedHomework.map((hw) => {
                            const score = Math.round((hw.correct_count / hw.total_questions) * 100)
                            const date = new Date(hw.completed_at || hw.created_at)

                            return (
                                <Card key={hw.id} className="border-gray-100">
                                    <CardContent className="p-4 flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className={cn(
                                                "w-10 h-10 rounded-full flex items-center justify-center",
                                                score >= 80 ? "bg-green-100" :
                                                    score >= 60 ? "bg-yellow-100" : "bg-red-100"
                                            )}>
                                                <span className={cn(
                                                    "text-sm font-bold",
                                                    score >= 80 ? "text-green-600" :
                                                        score >= 60 ? "text-yellow-600" : "text-red-600"
                                                )}>{score}%</span>
                                            </div>
                                            <div>
                                                <p className="font-medium text-gray-800">
                                                    {(hw.topic_lesson as any)?.name || 'Practice Session'}
                                                </p>
                                                <p className="text-xs text-gray-400">
                                                    {formatDate(date)}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-1 text-amber-500">
                                            <Star className="w-4 h-4 fill-amber-400" />
                                            <span className="text-sm font-medium">+{hw.xp_earned}</span>
                                        </div>
                                    </CardContent>
                                </Card>
                            )
                        })}
                    </div>
                </div>
            )}

            {/* Empty State */}
            {completedHomework.length === 0 && !inProgressHomework && !hasTodayHomework && (
                <div className="text-center py-8 text-gray-400">
                    <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>No practice sessions yet.</p>
                    <p className="text-sm">Complete your first homework to see your history!</p>
                </div>
            )}
        </div>
    )
}

function getGreeting(): string {
    const hour = new Date().getHours()
    if (hour < 12) return "Good morning"
    if (hour < 17) return "Good afternoon"
    return "Good evening"
}

function formatDate(date: Date): string {
    const now = new Date()
    const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24))

    if (diffDays === 0) return "Today"
    if (diffDays === 1) return "Yesterday"
    if (diffDays < 7) return `${diffDays} days ago`
    return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}
