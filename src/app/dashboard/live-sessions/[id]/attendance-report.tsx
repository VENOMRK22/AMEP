'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Check, X, Clock, RefreshCw } from 'lucide-react'
import { updateAttendanceStatus } from '@/app/dashboard/live-sessions/actions'
import { toast } from 'sonner'

export function AttendanceReport({ sessionId }: { sessionId: string }) {
    const [records, setRecords] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    const fetchRecords = async () => {
        setLoading(true)
        const supabase = createClient()
        const { data, error } = await supabase
            .from('attendance_records')
            .select(`
                *,
                student:profiles(full_name)
            `)
            .eq('session_id', sessionId)
            .order('status', { ascending: false }) // Present first

        if (error) {
            console.error("Fetch records error:", JSON.stringify(error, null, 2))
            toast.error("Failed to load records")
        } else {
            setRecords(data || [])
        }
        setLoading(false)
    }

    useEffect(() => {
        fetchRecords()
    }, [sessionId])

    const handleStatusChange = async (recordId: string, newStatus: 'PRESENT' | 'ABSENT') => {
        try {
            // Optimistic update
            setRecords(prev => prev.map(r => r.id === recordId ? { ...r, status: newStatus } : r))

            await updateAttendanceStatus(recordId, newStatus)
            toast.success(`Marked as ${newStatus}`)
        } catch (error) {
            toast.error("Failed to update status")
            fetchRecords() // Revert
        }
    }

    if (loading) return <div className="p-8 text-center">Loading Report...</div>

    return (
        <Card className="max-w-4xl mx-auto shadow-lg border-indigo-100">
            <CardHeader className="flex flex-row items-center justify-between border-b border-gray-50 bg-gray-50/50">
                <div>
                    <CardTitle className="text-xl text-indigo-950">Class Attendance Report</CardTitle>
                    <p className="text-sm text-gray-500 mt-1">Review and manage student presence.</p>
                </div>
                <Button variant="outline" size="sm" onClick={fetchRecords}><RefreshCw className="w-4 h-4 mr-2" /> Refresh</Button>
            </CardHeader>
            <CardContent className="p-0">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 text-gray-500 text-xs uppercase font-semibold">
                            <tr>
                                <th className="px-6 py-4 text-left">Student</th>
                                <th className="px-6 py-4 text-center">Active Time</th>
                                <th className="px-6 py-4 text-center">Interactions</th>
                                <th className="px-6 py-4 text-center">Status</th>
                                <th className="px-6 py-4 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {records.map((record) => (
                                <tr key={record.id} className="hover:bg-gray-50/50 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="font-medium text-gray-900">{record.student?.full_name || 'Unknown'}</div>
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-medium">
                                            <Clock className="w-3 h-3" />
                                            {record.percentage_active}%
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-center text-sm text-gray-600">
                                        {record.interactions_count}
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <Badge variant={record.status === 'PRESENT' ? 'default' : 'destructive'}
                                            className={record.status === 'PRESENT' ? 'bg-green-100 text-green-700 hover:bg-green-100' : 'bg-red-100 text-red-700 hover:bg-red-100 border-0'}>
                                            {record.status}
                                        </Badge>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        {record.status === 'ABSENT' ? (
                                            <Button size="sm" variant="outline"
                                                className="text-green-600 border-green-200 hover:bg-green-50"
                                                onClick={() => handleStatusChange(record.id, 'PRESENT')}
                                            >
                                                <Check className="w-4 h-4 mr-2" />
                                                Mark Present
                                            </Button>
                                        ) : (
                                            <Button size="sm" variant="ghost"
                                                className="text-red-400 hover:text-red-600 hover:bg-red-50"
                                                onClick={() => handleStatusChange(record.id, 'ABSENT')}
                                            >
                                                <X className="w-4 h-4 mr-2" />
                                                Mark Absent
                                            </Button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {records.length === 0 && (
                        <div className="p-12 text-center text-gray-400">No records found.</div>
                    )}
                </div>
            </CardContent>
        </Card>
    )
}
