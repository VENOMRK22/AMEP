import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import { getProjectDetails, getStudentTeam, getTeamTasks, getTeamMessages } from '@/app/actions/student-pbl-actions'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

export const dynamic = 'force-dynamic'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Users, Clock, Target, CheckCircle, List, MessageSquare, Star } from 'lucide-react'
import Link from 'next/link'
import { StudentTeamView } from '@/components/pbl/student-team-view'
import { StudentKanban } from '@/components/pbl/student-kanban'
import { PeerReviewForm } from '@/components/pbl/peer-review-form'
import { TeamChat } from '@/components/pbl/team-chat'

interface PageProps {
    params: Promise<{ id: string }>
}

export default async function StudentProjectDetailPage({ params }: PageProps) {
    const { id } = await params
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login')
    }

    // Verify student role
    const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()

    if (profile?.role === 'teacher') {
        redirect(`/dashboard/projects/${id}`)
    }

    const project = await getProjectDetails(id)
    if (!project) {
        notFound()
    }

    const { team, members } = await getStudentTeam(id)
    const tasks = team ? await getTeamTasks(team.id) : []
    const messages = team ? await getTeamMessages(team.id) : []

    const milestones = project.project_milestones || []

    return (
        <div className="space-y-6">
            {/* Back Button & Header */}
            <div className="flex items-start gap-4">
                <Link href="/dashboard/student-projects">
                    <Button variant="ghost" size="icon" className="shrink-0">
                        <ArrowLeft className="w-5 h-5" />
                    </Button>
                </Link>
                <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                        <Badge variant="outline">{project.subject || 'Project'}</Badge>
                        <Badge className="bg-green-100 text-green-700 border-0">Active</Badge>
                    </div>
                    <h1 className="text-2xl font-bold text-gray-900">{project.title}</h1>
                    {project.driving_question && (
                        <p className="text-gray-500 mt-1 italic">"{project.driving_question}"</p>
                    )}
                </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card className="bg-gradient-to-br from-blue-50 to-white">
                    <CardContent className="p-4 flex items-center gap-3">
                        <div className="p-2 bg-blue-100 rounded-lg">
                            <Clock className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">Duration</p>
                            <p className="font-semibold text-gray-900">{project.duration || 'TBD'}</p>
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-purple-50 to-white">
                    <CardContent className="p-4 flex items-center gap-3">
                        <div className="p-2 bg-purple-100 rounded-lg">
                            <Users className="w-5 h-5 text-purple-600" />
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">Team</p>
                            <p className="font-semibold text-gray-900">{team?.name || 'Not Assigned'}</p>
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-green-50 to-white">
                    <CardContent className="p-4 flex items-center gap-3">
                        <div className="p-2 bg-green-100 rounded-lg">
                            <Target className="w-5 h-5 text-green-600" />
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">Milestones</p>
                            <p className="font-semibold text-gray-900">{milestones.length} Phases</p>
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-amber-50 to-white">
                    <CardContent className="p-4 flex items-center gap-3">
                        <div className="p-2 bg-amber-100 rounded-lg">
                            <CheckCircle className="w-5 h-5 text-amber-600" />
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">Tasks Done</p>
                            <p className="font-semibold text-gray-900">
                                {tasks.filter(t => t.status === 'done').length}/{tasks.length}
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Main Content Tabs */}
            <Tabs defaultValue="overview" className="w-full">
                <TabsList className="grid grid-cols-5 w-full max-w-2xl">
                    <TabsTrigger value="overview" className="gap-2">
                        <Target className="w-4 h-4" />
                        Overview
                    </TabsTrigger>
                    <TabsTrigger value="team" className="gap-2">
                        <Users className="w-4 h-4" />
                        My Team
                    </TabsTrigger>
                    <TabsTrigger value="tasks" className="gap-2">
                        <List className="w-4 h-4" />
                        Tasks
                    </TabsTrigger>
                    <TabsTrigger value="review" className="gap-2">
                        <Star className="w-4 h-4" />
                        Peer Review
                    </TabsTrigger>
                    <TabsTrigger value="chat" className="gap-2">
                        <MessageSquare className="w-4 h-4" />
                        Chat
                    </TabsTrigger>
                </TabsList>

                {/* Overview Tab */}
                <TabsContent value="overview" className="mt-6">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-2 space-y-6">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Project Overview</CardTitle>
                                    <CardDescription>What you'll be working on</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div>
                                        <h4 className="font-medium text-gray-900 mb-2">Driving Question</h4>
                                        <p className="text-gray-600 bg-blue-50 p-4 rounded-lg italic">
                                            "{project.driving_question || 'No driving question specified.'}"
                                        </p>
                                    </div>

                                    <div className="mt-6">
                                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Project Roadmap & Steps</h3>
                                        <div className="space-y-6">
                                            {milestones.length === 0 ? (
                                                <p className="text-gray-400 italic">No steps defined yet.</p>
                                            ) : (
                                                milestones.sort((a: any, b: any) => a.week_number - b.week_number).map((m: any, i: number) => (
                                                    <div key={m.id} className="relative pl-8 border-l-2 border-indigo-100 last:border-l-0 pb-6 last:pb-0">
                                                        <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-indigo-600 ring-4 ring-white" />
                                                        <div className="mb-1 flex items-center gap-2">
                                                            <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
                                                                Week {m.week_number}
                                                            </span>
                                                            <Badge variant="outline" className="text-xs">{m.type}</Badge>
                                                        </div>
                                                        <h4 className="text-lg font-bold text-gray-900 mb-2">{m.title}</h4>
                                                        <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-wrap">
                                                            {m.description}
                                                        </p>
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        <div className="space-y-6">
                            <Card className="bg-gradient-to-br from-indigo-900 to-slate-900 text-white border-0">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Target className="w-5 h-5 text-indigo-400" />
                                        Your Goal
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-indigo-100 text-sm leading-relaxed">
                                        Complete all milestones and tasks to master this project. WORK TOGETHER with your team!
                                    </p>
                                    <div className="mt-6 p-4 bg-white/10 rounded-xl backdrop-blur-sm">
                                        <div className="flex justify-between text-sm mb-2">
                                            <span className="text-indigo-200">Progress</span>
                                            <span className="font-bold">{team?.progress || 0}%</span>
                                        </div>
                                        <div className="h-2 bg-black/20 rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-indigo-500 rounded-full transition-all duration-500"
                                                style={{ width: `${team?.progress || 0}%` }}
                                            />
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </TabsContent>

                {/* Team Tab */}
                <TabsContent value="team" className="mt-6">
                    <StudentTeamView team={team} members={members} />
                </TabsContent>

                {/* Tasks Tab (Kanban) */}
                <TabsContent value="tasks" className="mt-6">
                    {team ? (
                        <StudentKanban teamId={team.id} initialTasks={tasks} members={members} />
                    ) : (
                        <Card className="border-dashed">
                            <CardContent className="py-16 text-center">
                                <Users className="w-12 h-12 mx-auto text-gray-300 mb-4" />
                                <p className="text-gray-500">You need to be assigned to a team to manage tasks.</p>
                            </CardContent>
                        </Card>
                    )}
                </TabsContent>

                {/* Peer Review Tab */}
                <TabsContent value="review" className="mt-6">
                    {team && members.length > 0 ? (
                        <PeerReviewForm projectId={id} members={members} currentUserId={user.id} />
                    ) : (
                        <Card className="border-dashed">
                            <CardContent className="py-16 text-center">
                                <Star className="w-12 h-12 mx-auto text-gray-300 mb-4" />
                                <p className="text-gray-500">You need to be in a team to submit peer reviews.</p>
                            </CardContent>
                        </Card>
                    )}
                </TabsContent>

                {/* Chat Tab */}
                <TabsContent value="chat" className="mt-6">
                    {team ? (
                        <TeamChat teamId={team.id} initialMessages={messages} currentUserId={user.id} />
                    ) : (
                        <Card className="border-dashed">
                            <CardContent className="py-16 text-center">
                                <MessageSquare className="w-12 h-12 mx-auto text-gray-300 mb-4" />
                                <p className="text-gray-500">You need to be in a team to use team chat.</p>
                            </CardContent>
                        </Card>
                    )}
                </TabsContent>
            </Tabs>
        </div>
    )
}
