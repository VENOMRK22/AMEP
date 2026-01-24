'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Calendar, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

export function AttendanceView({ initialRecords }: { initialRecords: any[] }) {
    const [records, setRecords] = useState(initialRecords)
    const supabase = createClient()
    const router = useRouter()

    useEffect(() => {
        setRecords(initialRecords)
    }, [initialRecords])

    // Realtime Subscription
    useEffect(() => {
        const channel = supabase
            .channel('attendance_updates')
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'attendance_records'
                },
                (payload) => {
                    // Simple approach: Refresh the server component data
                    router.refresh()
                }
            )
            .subscribe()

        return () => {
            supabase.removeChannel(channel)
        }
    }, [supabase, router])

    // Stats
    const total = records.length
    const present = records.filter(r => r.status === 'PRESENT').length
    const percentage = total > 0 ? Math.round((present / total) * 100) : 100

    // Group by Date
    const groupedRecords = records.reduce((acc, record) => {
        const date = new Date(record.live_sessions?.created_at || record.date).toLocaleDateString(undefined, {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        })
        if (!acc[date]) {
            acc[date] = []
        }
        acc[date].push(record)
        return acc
    }, {} as Record<string, typeof records>)

    return (
        <div className="space-y-6">
            {/* Stats Cards */}
            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Overall Attendance</CardTitle>
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{percentage}%</div>
                        <p className="text-xs text-muted-foreground">
                            {present} present out of {total} sessions
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Grouped List View */}
            <div className="space-y-4">
                {records.length === 0 ? (
                    <div className="text-center py-12 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                        <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                            <Clock className="w-6 h-6 text-gray-400" />
                        </div>
                        <h3 className="text-lg font-medium text-gray-900">No records yet</h3>
                        <p className="text-gray-500">Attendance will appear here after your first live class.</p>
                    </div>
                ) : (
                    (Object.entries(groupedRecords) as [string, any[]][]).map(([date, dateRecords]) => (
                        <div key={date} className="border rounded-xl bg-white overflow-hidden shadow-sm">
                            <details className="group open:pb-4" open>
                                <summary className="flex items-center justify-between p-4 bg-gray-50 cursor-pointer hover:bg-gray-100 transition-colors list-none">
                                    <div className="flex items-center gap-3">
                                        <Calendar className="w-5 h-5 text-gray-500" />
                                        <span className="font-semibold text-gray-700">{date}</span>
                                        <Badge variant="outline" className="ml-2 text-xs">
                                            {dateRecords.length} Classes
                                        </Badge>
                                    </div>
                                    <div className="transform transition-transform group-open:rotate-180">
                                        <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                        </svg>
                                    </div>
                                </summary>

                                <div className="px-4 pt-2 space-y-3">
                                    {dateRecords.map((record: any) => (
                                        <Card key={record.id} className="overflow-hidden transition-all hover:shadow-md border-gray-100">
                                            <div className="flex items-center justify-between p-4">
                                                <div className="flex items-center gap-4">
                                                    <div className={`
                                                        w-10 h-10 rounded-full flex items-center justify-center border-2
                                                        ${record.status === 'PRESENT' ? 'bg-green-50 border-green-100 text-green-600' : 'bg-red-50 border-red-100 text-red-600'}
                                                     `}>
                                                        {record.status === 'PRESENT' ? <CheckCircle className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
                                                    </div>

                                                    <div>
                                                        <h3 className="font-semibold text-gray-900">{record.live_sessions?.subject || 'Unknown Subject'}</h3>
                                                        <p className="text-xs text-gray-500 flex items-center gap-2">
                                                            <Clock className="w-3 h-3" />
                                                            Active: {record.percentage_active}%
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="text-right">
                                                    <Badge variant={record.status === 'PRESENT' ? 'default' : 'destructive'} className={
                                                        record.status === 'PRESENT' ? 'bg-green-600' : 'bg-red-600'
                                                    }>
                                                        {record.status}
                                                    </Badge>
                                                </div>
                                            </div>
                                        </Card>
                                    ))}
                                </div>
                            </details>
                        </div>
                    ))
                )}
            </div>
        </div>
    )
}
