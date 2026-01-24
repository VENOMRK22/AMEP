import { createClient } from '@/lib/supabase/server'
import { AttendanceView } from './attendance-view'

// Server Component
export default async function AttendancePage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return <div>Access Denied</div>

    // Fetch Attendance Records
    const { data: records, error } = await supabase
        .from('attendance_records')
        .select(`
            *,
            live_sessions!session_id(subject, created_at)
        `)
        .eq('student_id', user.id)
        .order('date', { ascending: false })

    if (error) {
        console.error("Error fetching attendance:", JSON.stringify(error, null, 2))
    }

    // Check if Teacher (to show aggregate view?)
    // For MVP, just Student View for now as requested by user ("student end cant see any area")

    return (
        <div className="p-8 max-w-7xl mx-auto space-y-8">
            <div>
                <h1 className="text-3xl font-bold tracking-tight text-gray-900">Attendance History</h1>
                <p className="text-gray-500 mt-2">Track your presence and activity in live classes.</p>
            </div>

            <AttendanceView initialRecords={records || []} />
        </div>
    )
}
