import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Video, PlayCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { StartSessionCard } from '../live-session-components'
import Link from 'next/link'

export default async function LiveSessionsPage() {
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

  if (!isTeacher) {
    return (
      <div className="p-8">
        <h1 className="text-2xl font-bold mb-4">Live Sessions</h1>
        <p>Please check your dashboard for active sessions to join.</p>
      </div>
    )
  }

  // Check if teacher has an active session
  const { data: activeSession } = await supabase
    .from('live_sessions')
    .select(`
            id,
            subject,
            session_code,
            created_at,
            class:classes(name, standard)
        `)
    .eq('teacher_id', user.id)
    .eq('status', 'active')
    .maybeSingle()

  // Fetch classes created by this teacher
  const { data: classes } = await supabase
    .from('classes')
    .select('id, name, standard, medium')
    .eq('created_by', user.id)

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Live Classroom</h1>
        <p className="text-gray-500 mt-2">Manage your live sessions and interact with students in real-time.</p>
      </div>

      {/* Active Session Banner */}
      {activeSession && (
        <div className="bg-gradient-to-r from-red-500 to-orange-500 rounded-xl p-6 text-white shadow-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="relative">
                <span className="absolute -right-1 -top-1 w-3 h-3 bg-white rounded-full animate-ping" />
                <div className="bg-white/20 p-3 rounded-full">
                  <Video className="w-6 h-6 text-white" />
                </div>
              </div>
              <div>
                <h2 className="text-xl font-bold">Session In Progress</h2>
                <p className="text-white/80">
                  {(activeSession.class as any)?.[0]?.name} • {(activeSession.class as any)?.[0]?.standard}
                </p>
                <p className="text-white/60 text-sm mt-1">
                  Code: <span className="font-mono font-bold">{activeSession.session_code}</span>
                </p>
              </div>
            </div>
            <Link href={`/dashboard/live-sessions/${activeSession.id}`}>
              <Button className="bg-white text-red-600 hover:bg-white/90 shadow-lg">
                <PlayCircle className="w-4 h-4 mr-2" />
                Resume Session
              </Button>
            </Link>
          </div>
        </div>
      )}

      {/* Start New Session - only show if no active session */}
      {!activeSession && (
        <Card className="border-indigo-100 shadow-sm">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-100 rounded-lg">
                <Video className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <CardTitle>Start a New Session</CardTitle>
                <CardDescription>Select a class and subject to begin broadcasting.</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <StartSessionCard classes={classes || []} />
          </CardContent>
        </Card>
      )}

      {/* If active session exists, show a note */}
      {activeSession && (
        <div className="text-center text-gray-500 text-sm">
          End your current session before starting a new one.
        </div>
      )}
    </div>
  )
}
