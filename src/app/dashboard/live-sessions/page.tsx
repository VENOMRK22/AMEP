
import { Button } from '@/components/ui/button'
import { Plus, Video } from 'lucide-react'
import { createSession, joinSession } from '@/app/actions/session-actions'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'

export default async function LiveSessionsPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
        redirect('/login')
    }

    const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()

    const isTeacher = profile?.role === 'teacher'

    if (isTeacher) {
        return <TeacherLiveSessions />
    }

    return <StudentLiveSessions />
}

function TeacherLiveSessions() {
    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-gray-900">Live Sessions</h1>
                    <p className="text-gray-500">Manage your virtual classrooms and upcoming sessions</p>
                </div>
                <form action={createSession}>
                    <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white gap-2 shadow-sm">
                        <Plus className="w-4 h-4" />
                        Create Session
                    </Button>
                </form>
            </div>

            {/* Empty State */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-12 flex flex-col items-center justify-center text-center">
                <div className="bg-indigo-50 p-4 rounded-full mb-4">
                    <Video className="w-8 h-8 text-indigo-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No sessions scheduled</h3>
                <p className="text-gray-500 max-w-sm mb-6">
                    You haven't created any live sessions yet. Schedule your first class to interact with students in real-time.
                </p>
                 <form action={createSession}>
                    <Button variant="outline" type="submit" className="gap-2 border-indigo-200 text-indigo-700 hover:bg-indigo-50">
                        <Plus className="w-4 h-4" />
                        Create Session
                    </Button>
                </form>
            </div>
        </div>
    )
}

function StudentLiveSessions() {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-gray-900">Live Session</h1>
                <p className="text-gray-500">Join your virtual classroom</p>
            </div>

            <div className="max-w-md mx-auto mt-12">
                <Card className="border-blue-100 bg-blue-50/50 shadow-lg">
                    <CardHeader className="pb-3 text-center">
                        <div className="mx-auto bg-blue-100 p-3 rounded-full w-16 h-16 flex items-center justify-center mb-4">
                            <Video className="w-8 h-8 text-blue-600" />
                        </div>
                        <CardTitle className="text-xl font-semibold text-blue-900">
                            Join Live Class
                        </CardTitle>
                        <p className="text-sm text-blue-600/80">
                            Enter the 6-character code provided by your teacher
                        </p>
                    </CardHeader>
                    <CardContent>
                        <form action={joinSession} className="flex flex-col gap-4">
                            <Input 
                                name="sessionCode" 
                                placeholder="Enter code (e.g. AB12CD)" 
                                className="bg-white border-blue-200 focus:border-blue-400 focus:ring-blue-400 text-center text-lg tracking-widest uppercase h-12"
                                maxLength={10}
                                required
                            />
                            <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white h-11 text-base">
                                Join Session
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
