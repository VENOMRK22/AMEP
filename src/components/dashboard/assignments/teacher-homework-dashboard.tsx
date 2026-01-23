"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
    Users, Activity, AlertTriangle, CheckCircle, Clock,
    BookOpen, TrendingUp, Calendar, ArrowUpRight
} from "lucide-react"
import {
    getHomeworkComplianceStats,
    getRecentHomeworkActivity,
    getAtRiskStudents
} from "@/app/actions/teacher-homework-actions"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"

interface TeacherHomeworkDashboardProps {
    teacherId: string
}

export function TeacherHomeworkDashboard({ teacherId }: TeacherHomeworkDashboardProps) {
    const [stats, setStats] = useState<any>(null)
    const [recentActivity, setRecentActivity] = useState<any[]>([])
    const [atRisk, setAtRisk] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        async function loadData() {
            try {
                const [statsData, activityData, atRiskData] = await Promise.all([
                    getHomeworkComplianceStats(teacherId),
                    getRecentHomeworkActivity(teacherId),
                    getAtRiskStudents(teacherId)
                ])
                setStats(statsData)
                setRecentActivity(activityData)
                setAtRisk(atRiskData)
            } catch (error) {
                console.error("Failed to load teacher stats", error)
            } finally {
                setLoading(false)
            }
        }
        loadData()
    }, [teacherId])

    if (loading) {
        return <div className="p-8 text-center">Loading analytics...</div>
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight">Homework Analytics</h2>
                    <p className="text-muted-foreground">Monitor student practice and compliance</p>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline">Download Report</Button>
                </div>
            </div>

            {/* Overview Stats */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Daily Compliance</CardTitle>
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {stats?.completedToday || 0} / {stats?.totalStudents || 0}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Students completed homework today
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Weekly Engagement</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats?.overallCompliance || 0}%</div>
                        <p className="text-xs text-muted-foreground">
                            Active in last 7 days
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">At Risk Students</CardTitle>
                        <AlertTriangle className="h-4 w-4 text-red-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-red-600">{atRisk.length}</div>
                        <p className="text-xs text-muted-foreground">
                            Avg score &lt; 50% in recent sets
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Activity</CardTitle>
                        <Activity className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{recentActivity.length}</div>
                        <p className="text-xs text-muted-foreground">
                            Submissions loaded
                        </p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                {/* At Risk List & Class Breakdown */}
                <Card className="col-span-4">
                    <CardHeader>
                        <CardTitle>Attention Needed</CardTitle>
                        <CardDescription>
                            Students struggling with recent concepts
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {atRisk.length > 0 ? (
                            <div className="space-y-4">
                                {atRisk.map((student) => (
                                    <div key={student.studentId} className="flex items-center justify-between p-3 border rounded-lg bg-red-50 border-red-100">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-red-200 flex items-center justify-center text-red-700 font-bold text-xs">
                                                {student.name.charAt(0)}
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-gray-900">{student.name}</p>
                                                <p className="text-xs text-red-600">Avg Score: {student.recentAvg}%</p>
                                            </div>
                                        </div>
                                        <Button size="sm" variant="ghost" className="text-red-600 hover:text-red-700 hover:bg-red-100">
                                            View Details
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8 text-muted-foreground">
                                <CheckCircle className="h-8 w-8 mx-auto mb-2 text-green-500" />
                                <p>No students currently at risk!</p>
                            </div>
                        )}

                        <div className="mt-8">
                            <h4 className="text-sm font-medium mb-4">Class Engagement</h4>
                            <div className="space-y-3">
                                {stats?.classBreakdown?.map((cls: any) => (
                                    <div key={cls.id}>
                                        <div className="flex justify-between text-sm mb-1">
                                            <span>{cls.name}</span>
                                            <span className="font-medium">{cls.compliance}%</span>
                                        </div>
                                        <Progress value={cls.compliance} className="h-2" />
                                    </div>
                                ))}
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Recent Activity Feed */}
                <Card className="col-span-3">
                    <CardHeader>
                        <CardTitle>Recent Submissions</CardTitle>
                        <CardDescription>
                            Latest homework activity
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-6">
                            {recentActivity.map((activity) => (
                                <div key={activity.id} className="flex items-start gap-3">
                                    <div className={`mt-1 h-2 w-2 rounded-full ${activity.score >= 80 ? 'bg-green-500' :
                                        activity.score >= 50 ? 'bg-yellow-500' : 'bg-red-500'
                                        }`} />
                                    <div className="space-y-1">
                                        <p className="text-sm font-medium leading-none">
                                            {activity.studentName}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {activity.topic} • {activity.score}%
                                        </p>
                                        <p className="text-[10px] text-muted-foreground">
                                            {new Date(activity.completedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </p>
                                    </div>
                                    <div className="ml-auto font-medium text-xs text-indigo-600">
                                        +{activity.xp} XP
                                    </div>
                                </div>
                            ))}
                            {recentActivity.length === 0 && (
                                <p className="text-sm text-center text-muted-foreground py-4">
                                    No submissions yet.
                                </p>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
