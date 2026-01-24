import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { AttendanceView } from './attendance-view'

export default async function AttendancePage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login')
    }

    // Check Role
    const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()

    const isTeacher = profile?.role === 'teacher'

    // If teacher, maybe show a different view or redirect (for now, let's focus on student view or show empty for teacher)
    // Teachers usually view attendance PER CLASS/SESSION, not a personal log. 
    if (isTeacher) {
        return (
            <div className="p-8">
                <h1 className="text-2xl font-bold mb-4">Attendance Management</h1>
                <p className="text-gray-600">
                    To view or mark attendance, please go to a specific Class or Live Session.
                </p>
                {/* Could add links to classes here */}
            </div>
        )
    }

    // Fetch Student Attendance Records
    const { data: records, error } = await supabase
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
        .eq('student_id', user.id)
        .order('date', { ascending: false })

    if (error) {
        console.error('Error fetching attendance:', error)
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">My Attendance</h1>
                <p className="text-gray-500">Track your class participation and history.</p>
            </div>

            <AttendanceView initialRecords={records || []} />
        </div>
    )
}
