import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
    Users, Brain, AlertTriangle, TrendingUp, BookOpen,
    Clock, Activity
} from "lucide-react"
import { getClassMasteryOverview, getStudentMasteryList, getLessonMasteryHeatmap, getTeacherClasses } from "@/app/actions/teacher-mastery-actions"
import { cn } from "@/lib/utils"
import Link from "next/link"

interface PageProps {
    searchParams: { classId?: string }
}

export default async function LearningAnalyticsPage({ searchParams }: PageProps) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) redirect("/login")

    const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()

    if (profile?.role !== 'teacher') {
        redirect('/dashboard')
    }

    // Get selected class from URL
    const params = await searchParams
    const selectedClassId = params?.classId || undefined

    // Fetch classes for dropdown
    const classes = await getTeacherClasses(user.id)

    // Fetch data (filtered by class if selected)
    const [overview, students, heatmapData] = await Promise.all([
        getClassMasteryOverview(user.id, selectedClassId),
        getStudentMasteryList(user.id, selectedClassId),
        getLessonMasteryHeatmap(user.id, selectedClassId)
    ])

    const atRiskStudents = students.filter(s => s.status === 'at-risk')
    const selectedClass = classes.find(c => c.id === selectedClassId)

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="bg-gradient-to-r from-violet-900 to-indigo-900 rounded-2xl p-8 text-white shadow-xl relative overflow-hidden">
                <div className="relative z-10">
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="flex items-center gap-3 mb-2">
                                <Brain className="w-8 h-8" />
                                <h1 className="text-3xl font-bold">Learning Analytics</h1>
                            </div>
                            <p className="text-violet-100 max-w-xl">
                                Monitor student progress in adaptive learning. Identify struggling students and track mastery across topics.
                            </p>
                        </div>
                    </div>
                </div>
                <div className="absolute right-0 top-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
            </div>

            {/* Class Selector */}
            <Card className="border-gray-100">
                <CardContent className="p-4">
                    <div className="flex items-center gap-4 flex-wrap">
                        <span className="text-sm font-medium text-gray-600">Select Class:</span>
                        <div className="flex gap-2 flex-wrap">
                            <Link href="/dashboard/learning-analytics">
                                <button className={cn(
                                    "px-4 py-2 rounded-lg text-sm font-medium transition-all",
                                    !selectedClassId
                                        ? "bg-indigo-600 text-white"
                                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                                )}>
                                    All Classes
                                </button>
                            </Link>
                            {classes.map((cls) => (
                                <Link key={cls.id} href={`/dashboard/learning-analytics?classId=${cls.id}`}>
                                    <button className={cn(
                                        "px-4 py-2 rounded-lg text-sm font-medium transition-all",
                                        selectedClassId === cls.id
                                            ? "bg-indigo-600 text-white"
                                            : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                                    )}>
                                        {cls.name} ({cls.standard})
                                    </button>
                                </Link>
                            ))}
                        </div>
                    </div>
                    {selectedClass && (
                        <p className="mt-2 text-sm text-gray-500">
                            Showing analytics for: <span className="font-medium text-indigo-600">{selectedClass.name}</span>
                        </p>
                    )}
                </CardContent>
            </Card>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                <StatsCard
                    title="Total Students"
                    value={overview.totalStudents}
                    icon={Users}
                    color="blue"
                />
                <StatsCard
                    title="Active Learners"
                    value={overview.activeLearners}
                    icon={Activity}
                    subtext="Last 7 days"
                    color="green"
                />
                <StatsCard
                    title="Avg. Mastery"
                    value={`${overview.avgMastery}%`}
                    icon={TrendingUp}
                    color="indigo"
                />
                <StatsCard
                    title="At-Risk"
                    value={overview.atRiskCount}
                    icon={AlertTriangle}
                    subtext="Need attention"
                    color="red"
                />
                <StatsCard
                    title="Top Topic"
                    value={overview.topLesson || "None yet"}
                    icon={BookOpen}
                    color="purple"
                    small
                />
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Student Mastery Table - Takes 2 columns */}
                <Card className="lg:col-span-2 border-gray-100">
                    <CardHeader className="border-b bg-gray-50/50">
                        <CardTitle className="flex items-center gap-2 text-lg">
                            <Users className="w-5 h-5 text-indigo-600" />
                            Student Progress
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        {students.length === 0 ? (
                            <div className="p-8 text-center text-gray-400">
                                <Brain className="w-12 h-12 mx-auto mb-3 opacity-50" />
                                <p>No students have started adaptive learning yet.</p>
                                <p className="text-sm mt-1">Students will appear here once they start practicing.</p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
                                        <tr>
                                            <th className="px-4 py-3 text-left">Student</th>
                                            <th className="px-4 py-3 text-center">Lessons</th>
                                            <th className="px-4 py-3 text-center">Avg. Mastery</th>
                                            <th className="px-4 py-3 text-center">Last Active</th>
                                            <th className="px-4 py-3 text-center">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {students.slice(0, 15).map((student) => (
                                            <tr key={student.id} className="hover:bg-gray-50/50 transition-colors">
                                                <td className="px-4 py-3">
                                                    <div>
                                                        <div className="font-medium text-gray-900">{student.name}</div>
                                                        <div className="text-xs text-gray-400">{student.email}</div>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3 text-center text-gray-600">
                                                    {student.lessonsCount}
                                                </td>
                                                <td className="px-4 py-3 text-center">
                                                    <MasteryBadge value={student.avgMastery} />
                                                </td>
                                                <td className="px-4 py-3 text-center text-sm text-gray-500">
                                                    {student.lastActive
                                                        ? formatTimeAgo(student.lastActive)
                                                        : <span className="text-gray-300">Never</span>
                                                    }
                                                </td>
                                                <td className="px-4 py-3 text-center">
                                                    <StatusBadge status={student.status} />
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* At-Risk Alerts - Right sidebar */}
                <Card className="border-gray-100 border-l-4 border-l-red-400">
                    <CardHeader className="border-b bg-red-50/50">
                        <CardTitle className="flex items-center gap-2 text-lg text-red-800">
                            <AlertTriangle className="w-5 h-5" />
                            At-Risk Students
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-4 space-y-3">
                        {atRiskStudents.length === 0 ? (
                            <div className="text-center py-6 text-gray-400">
                                <span className="text-2xl">🎉</span>
                                <p className="mt-2 text-sm">No at-risk students!</p>
                            </div>
                        ) : (
                            atRiskStudents.slice(0, 5).map((student) => (
                                <div
                                    key={student.id}
                                    className="p-3 bg-red-50 rounded-lg border border-red-100"
                                >
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <div className="font-medium text-red-900">{student.name}</div>
                                            <div className="text-xs text-red-600 mt-1">
                                                {student.lessonsCount} lessons • {student.avgMastery}% avg
                                            </div>
                                        </div>
                                        <Badge variant="destructive" className="text-xs">
                                            {student.avgMastery}%
                                        </Badge>
                                    </div>
                                </div>
                            ))
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Heatmap Section */}
            {heatmapData.lessons.length > 0 && (
                <Card className="border-gray-100">
                    <CardHeader className="border-b bg-gray-50/50">
                        <CardTitle className="flex items-center gap-2 text-lg">
                            <Activity className="w-5 h-5 text-indigo-600" />
                            Lesson Mastery Heatmap
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-4 overflow-x-auto">
                        <div className="min-w-[600px]">
                            {/* Header row with lesson names */}
                            <div className="flex mb-2">
                                <div className="w-32 shrink-0"></div>
                                {heatmapData.lessons.map((lesson) => (
                                    <div
                                        key={lesson.id}
                                        className="flex-1 px-1 text-xs text-gray-500 text-center truncate"
                                        title={lesson.name}
                                    >
                                        {lesson.name.slice(0, 12)}...
                                    </div>
                                ))}
                            </div>
                            {/* Data rows */}
                            {heatmapData.students.map((student, sIdx) => (
                                <div key={student.id} className="flex items-center mb-1">
                                    <div className="w-32 shrink-0 text-sm text-gray-700 truncate pr-2" title={student.name}>
                                        {student.name}
                                    </div>
                                    {heatmapData.data[sIdx]?.map((value, lIdx) => (
                                        <div
                                            key={lIdx}
                                            className={cn(
                                                "flex-1 h-8 mx-0.5 rounded flex items-center justify-center text-xs font-medium",
                                                value === 0 ? "bg-gray-100 text-gray-400" :
                                                    value < 30 ? "bg-red-100 text-red-700" :
                                                        value < 60 ? "bg-yellow-100 text-yellow-700" :
                                                            value < 80 ? "bg-green-100 text-green-700" :
                                                                "bg-emerald-200 text-emerald-800"
                                            )}
                                        >
                                            {value > 0 ? `${value}%` : '-'}
                                        </div>
                                    ))}
                                </div>
                            ))}
                            {/* Legend */}
                            <div className="flex items-center gap-4 mt-4 text-xs text-gray-500">
                                <span>Legend:</span>
                                <div className="flex items-center gap-1"><div className="w-4 h-4 bg-gray-100 rounded"></div> Not started</div>
                                <div className="flex items-center gap-1"><div className="w-4 h-4 bg-red-100 rounded"></div> &lt;30%</div>
                                <div className="flex items-center gap-1"><div className="w-4 h-4 bg-yellow-100 rounded"></div> 30-60%</div>
                                <div className="flex items-center gap-1"><div className="w-4 h-4 bg-green-100 rounded"></div> 60-80%</div>
                                <div className="flex items-center gap-1"><div className="w-4 h-4 bg-emerald-200 rounded"></div> 80%+</div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    )
}

// Helper Components
function StatsCard({ title, value, icon: Icon, subtext, color, small }: any) {
    const colors: Record<string, string> = {
        blue: 'text-blue-600 bg-blue-50',
        green: 'text-emerald-600 bg-emerald-50',
        indigo: 'text-indigo-600 bg-indigo-50',
        red: 'text-red-600 bg-red-50',
        purple: 'text-purple-600 bg-purple-50'
    }

    return (
        <Card className="border-gray-100 hover:shadow-md transition-shadow">
            <CardContent className="p-4">
                <div className="flex items-start justify-between">
                    <div>
                        <p className="text-xs text-gray-500 uppercase tracking-wide font-medium">{title}</p>
                        <p className={cn(
                            "font-bold text-gray-900 mt-1",
                            small ? "text-sm" : "text-2xl"
                        )}>{value}</p>
                        {subtext && <p className="text-xs text-gray-400 mt-1">{subtext}</p>}
                    </div>
                    <div className={cn("p-2 rounded-lg", colors[color])}>
                        <Icon className="w-5 h-5" />
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}

function MasteryBadge({ value }: { value: number }) {
    const color = value < 30 ? 'bg-red-100 text-red-700' :
        value < 60 ? 'bg-yellow-100 text-yellow-700' :
            value < 80 ? 'bg-green-100 text-green-700' :
                'bg-emerald-100 text-emerald-700'

    return (
        <span className={cn("px-2 py-1 rounded-full text-xs font-medium", color)}>
            {value}%
        </span>
    )
}

function StatusBadge({ status }: { status: 'good' | 'attention' | 'at-risk' }) {
    const config = {
        'good': { label: 'Good', class: 'bg-green-100 text-green-700' },
        'attention': { label: 'Needs Attention', class: 'bg-yellow-100 text-yellow-700' },
        'at-risk': { label: 'At Risk', class: 'bg-red-100 text-red-700' }
    }

    return (
        <span className={cn("px-2 py-1 rounded-full text-xs font-medium", config[status].class)}>
            {config[status].label}
        </span>
    )
}

function formatTimeAgo(dateStr: string): string {
    const date = new Date(dateStr)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 60) return `${diffMins}m ago`
    if (diffHours < 24) return `${diffHours}h ago`
    if (diffDays < 7) return `${diffDays}d ago`
    return date.toLocaleDateString()
}
