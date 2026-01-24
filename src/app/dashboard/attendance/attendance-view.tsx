'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Calendar, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react'

export function AttendanceView({ initialRecords }: { initialRecords: any[] }) {

    // Stats
    const total = initialRecords.length
    const present = initialRecords.filter(r => r.status === 'PRESENT').filter(r => r.status === 'PRESENT').length
    const percentage = total > 0 ? Math.round((present / total) * 100) : 100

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
                {/* Add more stats if needed */}
            </div>

            {/* List View */}
            <div className="grid gap-4">
                {initialRecords.length === 0 ? (
                    <div className="text-center py-12 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                        <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                            <Clock className="w-6 h-6 text-gray-400" />
                        </div>
                        <h3 className="text-lg font-medium text-gray-900">No records yet</h3>
                        <p className="text-gray-500">Attendance will appear here after your first live class.</p>
                    </div>
                ) : (
                    initialRecords.map((record) => (
                        <Card key={record.id} className="overflow-hidden transition-all hover:shadow-md">
                            <div className="flex items-center justify-between p-6">
                                <div className="flex items-center gap-4">
                                    <div className={`
                                        w-12 h-12 rounded-full flex items-center justify-center border-4
                                        ${record.status === 'PRESENT' ? 'bg-green-50 border-green-100 text-green-600' : 'bg-red-50 border-red-100 text-red-600'}
                                     `}>
                                        {record.status === 'PRESENT' ? <CheckCircle className="w-6 h-6" /> : <XCircle className="w-6 h-6" />}
                                    </div>

                                    <div>
                                        <h3 className="text-lg font-semibold text-gray-900">{record.live_sessions?.subject || 'Unknown Subject'}</h3>
                                        <p className="text-sm text-gray-500 flex items-center gap-2">
                                            <Calendar className="w-3 h-3" />
                                            {new Date(record.live_sessions?.created_at || record.date).toLocaleDateString()}
                                            <span className="w-1 h-1 bg-gray-300 rounded-full" />
                                            <Clock className="w-3 h-3" />
                                            Active: {record.percentage_active}%
                                        </p>
                                    </div>
                                </div>

                                <div className="text-right">
                                    <Badge variant={record.status === 'PRESENT' ? 'default' : 'destructive'} className={
                                        record.status === 'PRESENT' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'
                                    }>
                                        {record.status}
                                    </Badge>
                                    <p className="text-xs text-gray-400 mt-1">
                                        {record.interactions_count} interactions
                                    </p>
                                </div>
                            </div>
                        </Card>
                    ))
                )}
            </div>
        </div>
    )
}
