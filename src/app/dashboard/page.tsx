import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { BookOpen, Clock, Users, Calendar, TrendingUp, ClipboardList, Video, PlayCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ActiveSessionAlert } from './live-session-components'
import { SubjectMasteryCard } from '@/components/dashboard/subject-mastery-card'
import { AttendanceView } from './attendance/attendance-view'

export default async function DashboardPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login')
    }

    const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()

    const isTeacher = profile?.role === 'teacher'
    const isParent = profile?.role === 'parent'

    if (isTeacher) {
        // Fetch classes created by this teacher
        const { data: classes } = await supabase
            .from('classes')
            .select('id, name, standard, medium')
            .eq('created_by', user.id)

        return <TeacherDashboard profile={profile} classes={classes || []} />
    }

    if (isParent) {
        // 1. Fetch Links with Debug Logging
        console.log(`[ParentDashboard] Fetching links for parent: ${user.id}`)
        const { data: links, error: linkError } = await supabase
            .from('parent_student_links')
            .select('student_id')
            .eq('parent_id', user.id)

        if (linkError) {
            console.error('[ParentDashboard] Link Fetch Error:', linkError)
        } else {
            console.log(`[ParentDashboard] Found ${links?.length || 0} links.`)
        }

        const students: any[] = []

        // 2. Fetch Details for Each Student (Iterative for safety/debug)
        if (links && links.length > 0) {
            for (const link of links) {
                const { data: studentProfile } = await supabase
                    .from('profiles')
                    .select('*')
                    .eq('id', link.student_id)
                    .single()

                if (studentProfile) {
                    // A. Attendance Stats
                    const { count: presentCount } = await supabase
                        .from('attendance_records')
                        .select('*', { count: 'exact', head: true })
                        .eq('student_id', link.student_id)
                        .eq('status', 'PRESENT')

                    const { count: totalSessions } = await supabase
                        .from('attendance_records')
                        .select('*', { count: 'exact', head: true })
                        .eq('student_id', link.student_id)

                    const attendancePct = totalSessions ? Math.round((presentCount || 0) / totalSessions * 100) : 0

                    // B. Mastery Score (Average & Subject Breakdown)
                    const { data: masteryData } = await supabase
                        .from('student_mastery')
                        .select(`
                            mastery_score,
                            lessons (
                                subjects (
                                    name
                                )
                            )
                        `)
                        .eq('student_id', link.student_id)

                    let avgMastery = 0
                    const subjectScores: Record<string, { total: number, count: number }> = {}

                    if (masteryData && masteryData.length > 0) {
                        const totalScore = masteryData.reduce((sum, item) => sum + (Number(item.mastery_score) || 0), 0)
                        avgMastery = Math.round(totalScore / masteryData.length)

                        // Aggregate per subject
                        masteryData.forEach((item: any) => {
                            const subjectName = item.lessons?.subjects?.name || 'General'
                            if (!subjectScores[subjectName]) {
                                subjectScores[subjectName] = { total: 0, count: 0 }
                            }
                            subjectScores[subjectName].total += Number(item.mastery_score) || 0
                            subjectScores[subjectName].count += 1
                        })
                    }

                    function getSubjectColor(subject: string) {
                        const lower = subject.toLowerCase()
                        if (lower.includes('math') || lower.includes('गणित')) return '#f59e0b'
                        if (lower.includes('science') || lower.includes('विज्ञान')) return '#3b82f6'
                        if (lower.includes('english')) return '#10b981'
                        if (lower.includes('history') || lower.includes('इतिहास')) return '#f97316'
                        if (lower.includes('geography') || lower.includes('भूगोल')) return '#8b5cf6'
                        return '#6b7280'
                    }

                    const subjectMasteryList = Object.entries(subjectScores).map(([name, data]) => ({
                        subject: name,
                        score: Math.round(data.total / data.count),
                        color: getSubjectColor(name)
                    }))

                    // C. Homework Streak
                    const { data: streakData } = await supabase
                        .from('student_streaks')
                        .select('current_streak')
                        .eq('student_id', link.student_id)
                        .maybeSingle()

                    // D. Pending Homework
                    const { count: pendingHomework } = await supabase
                        .from('homework_sets')
                        .select('*', { count: 'exact', head: true })
                        .eq('student_id', link.student_id)
                        .eq('status', 'pending')

                    // E. Attendance Records (History)
                    const { data: attendanceRecords } = await supabase
                        .from('attendance_records')
                        .select(`
                            *,
                            live_sessions (
                                id,
                                subject,
                                created_at,
                                class_id
                            )
                        `)
                        .eq('student_id', link.student_id)
                        .order('date', { ascending: false })
                        .limit(5) // Show recent 5 for overview, or all? User said "lec data same as student", let's give 5-10 or all. Let's do 10.

                    students.push({
                        ...studentProfile,
                        stats: {
                            attendance: attendancePct,
                            mastery: avgMastery,
                            streak: streakData?.current_streak || 0,
                            pendingHomework: pendingHomework || 0,
                            subjectMastery: subjectMasteryList,
                            attendanceHistory: attendanceRecords || []
                        }
                    })
                }
            }
        }

        return <ParentDashboard profile={profile} students={students} />
    }

    // ... existing Student Dashboard logic ...
    // For student, check for active sessions (unchanged)
    const { data: enrollments } = await supabase
        // ...
        // (Ensure the rest of the function remains valid or is re-included if needed by the edit range)

        .from('class_members')
        .select('class_id')
        .eq('user_id', user.id)
        .eq('status', 'active')

    let activeSession = null
    if (enrollments && enrollments.length > 0) {
        const classIds = enrollments.map(e => e.class_id)
        console.log('[Student Dashboard] Enrolled class IDs:', classIds)

        const { data: session, error } = await supabase
            .from('live_sessions')
            .select(`
                id,
                subject,
                class:classes(name)
            `)
            .in('class_id', classIds)
            .eq('status', 'active')
            .limit(1)
            .maybeSingle() // Use maybeSingle instead of single to avoid error when no session found

        if (error) {
            console.error('[Student Dashboard] Error fetching session:', error)
        }

        if (session) {
            console.log('[Student Dashboard] Found active session:', session)
            activeSession = session
        } else {
            console.log('[Student Dashboard] No active sessions found')
        }
    } else {
        console.log('[Student Dashboard] No enrollments found for user')
    }

    return <StudentDashboard profile={profile} activeSession={activeSession} />
}

function StudentDashboard({ profile, activeSession }: { profile: any, activeSession: any }) {
    return (
        <div className="space-y-8">
            {/* Active Live Session Alert */}
            {activeSession && (
                <ActiveSessionAlert
                    subject={activeSession.subject}
                    className={activeSession.class.name}
                    sessionId={activeSession.id}
                />
            )}

            {/* Welcome Banner */}
            <div className="bg-gradient-to-r from-[#214444] to-teal-800 rounded-2xl p-8 text-[#EFE8D8] shadow-xl relative overflow-hidden">
                <div className="relative z-10">
                    <h1 className="text-3xl font-bold mb-2">Welcome, {profile?.full_name?.split(' ')[0]}!</h1>
                    <p className="text-[#EFE8D8]/80 max-w-xl">
                        Ready to start your learning journey? Explore your dashboard to get started.
                    </p>
                </div>
                <div className="absolute right-0 top-0 w-64 h-64 bg-[#EFE8D8]/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                <div className="absolute right-20 bottom-0 w-32 h-32 bg-teal-500/20 rounded-full blur-2xl translate-y-1/2" />
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatsCard
                    title="Attendance"
                    value="--"
                    icon={Calendar}
                    subtext="No records yet"
                    color="blue"
                />
                <StatsCard
                    title="Assignments"
                    value="0"
                    icon={BookOpen}
                    subtext="Pending"
                    color="blue"
                />
                <StatsCard
                    title="Study Hours"
                    value="0h"
                    icon={Clock}
                    subtext="This week"
                    color="blue"
                />
                <StatsCard
                    title="Avg. Grade"
                    value="--"
                    icon={TrendingUp}
                    subtext="No grades yet"
                    color="blue"
                />
            </div>

            {/* Content Area Placeholder */}
            <div className="bg-white rounded-xl border border-gray-100 h-96 flex flex-col items-center justify-center text-gray-400 p-6 text-center">
                <div className="bg-gray-50 p-4 rounded-full mb-4">
                    <ClipboardList className="w-8 h-8 text-gray-300" />
                </div>
                <p className="text-lg font-medium text-gray-500">Your Activity Log</p>
                <p className="text-sm">Class schedule and recent activity will appear here once you start using the app.</p>
            </div>
        </div>
    )
}

function TeacherDashboard({ profile, classes }: { profile: any, classes: any[] }) {
    // const subjects = profile?.teaching_subjects || []
    // const classNames = profile?.teaching_standards || [] // using real classes now

    return (
        <div className="space-y-8">
            {/* Welcome Banner - Teacher themed */}
            <div className="bg-gradient-to-r from-[#214444] to-teal-900 rounded-2xl p-8 text-[#EFE8D8] shadow-xl relative overflow-hidden">
                <div className="relative z-10">
                    <h1 className="text-3xl font-bold mb-2">Welcome, {profile?.full_name?.split(' ')[0]}!</h1>
                    <p className="text-[#EFE8D8]/80 max-w-xl">
                        Ready to manage your classroom? Create your first class or assignment to get started.
                    </p>
                    <div className="flex gap-2 mt-4">
                        {classes.length > 0 ? (
                            classes.slice(0, 3).map((cls: any) => (
                                <span key={cls.id} className="px-3 py-1 bg-[#EFE8D8]/10 rounded-full text-sm font-medium">
                                    {cls.name}
                                </span>
                            ))
                        ) : (
                            <span className="px-3 py-1 bg-[#EFE8D8]/5 rounded-full text-sm font-medium italic opacity-70">
                                No classes created yet
                            </span>
                        )}
                    </div>
                </div>
                <div className="absolute right-0 top-0 w-64 h-64 bg-[#EFE8D8]/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                <div className="absolute right-20 bottom-0 w-32 h-32 bg-teal-600/20 rounded-full blur-2xl translate-y-1/2" />
            </div>

            {/* Live Session Starter Link */}
            <div className="bg-gradient-to-r from-red-50 to-orange-50 rounded-xl border border-red-100 p-6 flex items-center justify-between shadow-sm">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-red-100 rounded-full">
                        <Video className="w-6 h-6 text-red-600" />
                    </div>
                    <div>
                        <h2 className="text-lg font-semibold text-gray-900">Live Classroom</h2>
                        <p className="text-sm text-gray-500">Video conferencing for your classes</p>
                    </div>
                </div>
                <a href="/dashboard/live-sessions">
                    <Button className="bg-red-600 hover:bg-red-700 text-white">
                        Manage Sessions &rarr;
                    </Button>
                </a>
            </div>

            {/* Teacher Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatsCard
                    title="Total Students"
                    value="0"
                    icon={Users}
                    subtext="Across all classes"
                    color="indigo"
                />
                <StatsCard
                    title="Classes Today"
                    value="0"
                    icon={BookOpen}
                    subtext="No classes scheduled"
                    color="indigo"
                />
                <StatsCard
                    title="Pending Reviews"
                    value="0"
                    icon={ClipboardList}
                    subtext="Assignments"
                    color="indigo"
                />
                <StatsCard
                    title="Avg. Class Score"
                    value="--"
                    icon={TrendingUp}
                    subtext="No data yet"
                    color="indigo"
                />
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <QuickActionCard
                    title="Create Assignment"
                    description="Assign work to your classes"
                    icon={ClipboardList}
                    href="/dashboard/assignments/new"
                />
                <QuickActionCard
                    title="View Students"
                    description="Check student progress"
                    icon={Users}
                    href="/dashboard/students"
                />
                <QuickActionCard
                    title="Class Reports"
                    description="View performance analytics"
                    icon={TrendingUp}
                    href="/dashboard/reports"
                />
            </div>
        </div>
    )
}

// Import server action (needs to be at top of file or passed down, but we ca use a client component wrapper or form action)
import { linkStudent } from './parent-actions'

function ParentDashboard({ profile, students }: { profile: any, students: any[] }) {
    return (
        <div className="space-y-8">
            {/* Welcome Banner */}
            <div className="bg-gradient-to-r from-emerald-900 to-teal-900 rounded-2xl p-8 text-white shadow-xl relative overflow-hidden">
                <div className="relative z-10">
                    <h1 className="text-3xl font-bold mb-2">Welcome, {profile?.full_name?.split(' ')[0]}!</h1>
                    <p className="text-emerald-100 max-w-xl">
                        Track your child's progress, attendance, and mastery levels in real-time.
                    </p>
                </div>
                {/* ... existing decoration ... */}
            </div>

            {/* Manual Link Form (Visible if no students, or always visible at bottom/settings in future) */}
            {students.length === 0 && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-6">
                    <h3 className="text-lg font-semibold text-amber-900 mb-2">Link Your Child</h3>
                    <p className="text-amber-800 mb-4 text-sm">
                        If you haven't linked your child yet, enter their "Parent Connection Code" below.
                        <br /><span className="text-xs opacity-75">(Found in their Student Profile)</span>
                    </p>
                    <form action={linkStudent} className="flex gap-4 max-w-md">
                        <input
                            name="code"
                            type="text"
                            placeholder="Enter 6-char Code"
                            className="flex-1 rounded-lg border-amber-300 focus:ring-amber-500 uppercase font-mono p-2"
                            required
                        />
                        <Button type="submit" className="bg-amber-700 hover:bg-amber-800 text-white">
                            Link Student
                        </Button>
                    </form>
                </div>
            )}

            {/* Linked Students Grid */}
            <div className="grid grid-cols-1 gap-8">
                {students.map((student) => (
                    <div key={student.id} className="space-y-4">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold text-lg">
                                {student.full_name?.charAt(0) || 'S'}
                            </div>
                            <h2 className="text-2xl font-bold text-gray-800">{student.full_name}</h2>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            <StatsCard
                                title="Attendance"
                                value={`${student.stats?.attendance || 0}%`}
                                icon={Calendar}
                                subtext="Present"
                                color="emerald"
                            />
                            <StatsCard
                                title="Avg. Mastery"
                                value={`${student.stats?.mastery || 0}%`}
                                icon={TrendingUp}
                                subtext="Adaptive Score"
                                color="emerald"
                            />
                            <StatsCard
                                title="Homework Streak"
                                value={student.stats?.streak || 0}
                                icon={TrendingUp} // Fire icon would be better if available
                                subtext="Days in a row"
                                color="emerald"
                            />
                            <StatsCard
                                title="Pending Tasks"
                                value={student.stats?.pendingHomework || 0}
                                icon={ClipboardList}
                                subtext="Due Soon"
                                color="emerald"
                            />
                        </div>

                        {/* Subject Mastery Breakdown */}
                        <div className="mt-6">
                            <SubjectMasteryCard scores={student.stats?.subjectMastery || []} />
                        </div>

                        {/* Recent Attendance / Lecture Data */}
                        <div className="mt-8">
                            <h3 className="text-lg font-semibold text-gray-700 mb-4 flex items-center gap-2">
                                <Calendar className="w-5 h-5" />
                                Recent Lecture Attendance
                            </h3>
                            <AttendanceView initialRecords={student.stats?.attendanceHistory || []} />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}

function StatsCard({ title, value, icon: Icon, subtext, trend, trendUp, color = 'blue' }: any) {
    const colors = {
        blue: 'text-[#214444]',
        indigo: 'text-[#214444]',
        emerald: 'text-[#214444]'
    }
    return (
        <Card className="border-gray-100 bg-white/50 backdrop-blur-sm hover:shadow-md transition-all">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-sm font-medium text-gray-500">{title}</CardTitle>
                <Icon className={`w-4 h-4 ${colors[color as keyof typeof colors] || colors.blue} opacity-50`} />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold text-gray-900 mb-1">{value}</div>
                {(subtext || trend) && (
                    <p className="text-xs text-gray-500 flex items-center gap-1">
                        {trend && (
                            <span className={trendUp ? "text-emerald-600 font-medium" : "text-red-600 font-medium"}>
                                {trend}
                            </span>
                        )}
                        {subtext}
                    </p>
                )}
            </CardContent>
        </Card>
    )
}

function QuickActionCard({ title, description, icon: Icon, href }: any) {
    return (
        <a href={href} className="block">
            <Card className="border-gray-100 bg-white hover:shadow-lg hover:border-indigo-200 transition-all cursor-pointer group">
                <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                        <div className="p-3 rounded-xl bg-[#214444]/5 group-hover:bg-[#214444]/10 transition-colors">
                            <Icon className="w-6 h-6 text-[#214444]" />
                        </div>
                        <div>
                            <h3 className="font-semibold text-gray-900 group-hover:text-[#214444] transition-colors">{title}</h3>
                            <p className="text-sm text-gray-500 mt-1">{description}</p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </a>
    )
}


