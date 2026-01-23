import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { BookOpen, Clock, Users, Calendar, TrendingUp, ClipboardList, Video } from 'lucide-react'
import { Button } from '@/components/ui/button'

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

    if (isTeacher) {
        return <TeacherDashboard profile={profile} />
    }

    return <StudentDashboard profile={profile} />
}

function StudentDashboard({ profile }: { profile: any }) {
    return (
        <div className="space-y-8">
            {/* Welcome Banner */}
            <div className="bg-gradient-to-r from-blue-900 to-indigo-900 rounded-2xl p-8 text-white shadow-xl relative overflow-hidden">
                <div className="relative z-10">
                    <h1 className="text-3xl font-bold mb-2">Welcome, {profile?.full_name?.split(' ')[0]}!</h1>
                    <p className="text-blue-100 max-w-xl">
                        Ready to start your learning journey? Explore your dashboard to get started.
                    </p>
                </div>
                <div className="absolute right-0 top-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                <div className="absolute right-20 bottom-0 w-32 h-32 bg-blue-500/20 rounded-full blur-2xl translate-y-1/2" />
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

function TeacherDashboard({ profile }: { profile: any }) {
    const subjects = profile?.teaching_subjects || []
    const classes = profile?.teaching_standards || []

    return (
        <div className="space-y-8">
            {/* Welcome Banner - Teacher themed */}
            <div className="bg-gradient-to-r from-indigo-900 to-purple-900 rounded-2xl p-8 text-white shadow-xl relative overflow-hidden">
                <div className="relative z-10">
                    <h1 className="text-3xl font-bold mb-2">Welcome, {profile?.full_name?.split(' ')[0]}!</h1>
                    <p className="text-indigo-100 max-w-xl">
                        Ready to manage your classroom? Create your first class or assignment to get started.
                    </p>
                    <div className="flex gap-2 mt-4">
                        {classes.length > 0 ? (
                            classes.slice(0, 3).map((cls: string) => (
                                <span key={cls} className="px-3 py-1 bg-white/10 rounded-full text-sm font-medium">
                                    {cls}
                                </span>
                            ))
                        ) : (
                             <span className="px-3 py-1 bg-white/5 rounded-full text-sm font-medium italic opacity-70">
                                No classes assigned
                            </span>
                        )}
                    </div>
                </div>
                <div className="absolute right-0 top-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                <div className="absolute right-20 bottom-0 w-32 h-32 bg-purple-500/20 rounded-full blur-2xl translate-y-1/2" />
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

            {/* Content Area Placeholder */}
            <div className="bg-white rounded-xl border border-gray-100 h-64 flex flex-col items-center justify-center text-gray-400 p-6 text-center">
                 <div className="bg-gray-50 p-4 rounded-full mb-4">
                    <Calendar className="w-8 h-8 text-gray-300" />
                </div>
                <p className="text-lg font-medium text-gray-500">No scheduled classes</p>
                <p className="text-sm">Your daily schedule and recent activity will appear here.</p>
            </div>
        </div>
    )
}

function StatsCard({ title, value, icon: Icon, subtext, trend, trendUp, color = 'blue' }: any) {
    const colors = {
        blue: 'text-blue-900',
        indigo: 'text-indigo-900'
    }
    return (
        <Card className="border-gray-100 bg-white/50 backdrop-blur-sm hover:shadow-md transition-all">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-sm font-medium text-gray-500">{title}</CardTitle>
                <Icon className={`w-4 h-4 ${colors[color as keyof typeof colors]} opacity-50`} />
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
                        <div className="p-3 rounded-xl bg-indigo-50 group-hover:bg-indigo-100 transition-colors">
                            <Icon className="w-6 h-6 text-indigo-600" />
                        </div>
                        <div>
                            <h3 className="font-semibold text-gray-900 group-hover:text-indigo-900 transition-colors">{title}</h3>
                            <p className="text-sm text-gray-500 mt-1">{description}</p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </a>
    )
}


