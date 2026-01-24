import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { BookOpen } from 'lucide-react'
import LiveSessionPageClient from './page-client'

export default async function LiveSessionPage({ params }: { params: { id: string } }) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login')
    }

    const { id } = await params

    const { data: session } = await supabase
        .from('live_sessions')
        .select(`
            id,
            subject,
            status,
            teacher_id,
            session_code,
            class:classes(name, standard)
        `)
        .eq('id', id)
        .single()

    if (!session || session.status === 'ended') {
        redirect('/dashboard/live-sessions')
    }

    const isTeacher = user.id === session.teacher_id
    // @ts-ignore
    const className = Array.isArray(session.class) ? session.class[0]?.name : session.class?.name
    // @ts-ignore
    const classStandard = Array.isArray(session.class) ? session.class[0]?.standard : session.class?.standard

    return (
        <LiveSessionPageClient
            session={session}
            user={user}
            className={className}
            classStandard={classStandard}
        />
    )
}
