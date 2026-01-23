
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Video, Mic, MicOff, VideoOff, PhoneOff, MessageSquare, Users as UsersIcon, BarChart as ChartIcon, Hand, HelpCircle } from 'lucide-react'
import { endSession } from '@/app/actions/session-actions'

export default async function SessionRoom({ params }: { params: { id: string } }) {
    // Awaiting params to satisfy Next.js requirement for dynamic routes if needed
    // In Next 15+ we might need to await params, but for now access directly or await if it's a promise
    const { id } = await params

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login')
    }

    // Fetch session details
    const { data: session } = await supabase
        .from('live_sessions')
        .select('*')
        .eq('id', id)
        .single()

    if (!session) {
        return <div>Session not found</div>
    }

    const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()

    const isTeacher = session.teacher_id === user.id
    const userRole = profile?.role || 'student'

    if (isTeacher) {
        return <TeacherRoom session={session} />
    }

    return <StudentRoom session={session} />
}

import TeacherSessionView from '@/components/dashboard/live-session/teacher-view'
import { leaveSession } from '@/app/actions/session-actions'

async function TeacherRoom({ session }: { session: any }) {
    const supabase = await createClient()
    
    // Fetch participant count
    const { count } = await supabase
        .from('session_participants')
        .select('*', { count: 'exact', head: true })
        .eq('session_id', session.id)

    // Check if session is ended
    if (session.status === 'ended') {
        return (
            <div className="h-[calc(100vh-8rem)] flex items-center justify-center">
                 <div className="text-center">
                    <h1 className="text-2xl font-bold text-gray-900 mb-2">Session Ended</h1>
                    <p className="text-gray-500 mb-4">This session has been closed.</p>
                    <Button variant="outline" asChild>
                        <a href="/dashboard/live-sessions">Back to Live Sessions</a>
                    </Button>
                </div>
            </div>
        )
    }

    return <TeacherSessionView session={session} initialCount={count || 0} />
}

import ConfusionDetector from '@/components/dashboard/live-session/confusion-detector'

function StudentRoom({ session }: { session: any }) {
    // Client-safe wrapper if needed, but for simple 'action' prop it works directly
    // Ideally we should use useTransition or similar in a client component, but passing ref acts works too.
    const leaveSessionWithId = leaveSession.bind(null, session.id)

    return (
        <div className="h-[calc(100vh-8rem)] flex flex-col gap-4">
             <header className="flex items-center justify-between bg-white p-4 rounded-xl border border-gray-200">
                <div className="flex items-center gap-4">
                    <div className="px-3 py-1 bg-red-100 text-red-600 rounded-full text-xs font-bold uppercase tracking-wider">
                        Live
                    </div>
                     <h1 className="font-semibold text-gray-900">Class Session</h1>
                </div>
                <form action={leaveSessionWithId}>
                    <Button type="submit" variant="outline" size="sm" className="text-red-600 hover:bg-red-50 hover:text-red-700 border-red-100">
                        Leave
                    </Button>
                </form>
            </header>


            <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6 min-h-0">
                {/* Main Video Feed (Teacher) */}
                <div className="lg:col-span-2 bg-black rounded-xl overflow-hidden relative flex items-center justify-center aspect-video lg:aspect-auto">
                     <div className="text-center text-white/50">
                        <Video className="w-16 h-16 mx-auto mb-4 opacity-50" />
                        <p className="text-lg font-medium">Teacher's Camera Feed</p>
                    </div>
                </div>

                {/* Student Controls */}
                <div className="flex flex-col gap-4">
                     {/* ML Confusion Detector */}
                    <ConfusionDetector sessionId={session.id} />

                    {/* Polls Area */}
                    <Card className="flex-1 flex flex-col">
                        <CardHeader className="pb-2">
                             <CardTitle className="text-gray-900 text-base flex items-center gap-2">
                                <ChartIcon className="w-4 h-4" />
                                Live Polls
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="flex-1 flex items-center justify-center text-center p-6 bg-gray-50/50 rounded-b-xl m-1">
                             <div>
                                <p className="text-sm text-gray-500">Waiting for teacher to start a poll...</p>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}
