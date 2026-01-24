'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { RealtimeChannel } from '@supabase/supabase-js'
import { AlertTriangle, Eye, EyeOff, User, Clock } from 'lucide-react'

interface EngagementHeatmapProps {
    channel: RealtimeChannel | null
}

// Strictly matching the PresenceStatus from useActivityTracker
type PresenceStatus = 'ONLINE' | 'IDLE' | 'AWAY'

interface StudentPresence {
    user_id: string
    full_name: string
    status: PresenceStatus
    online_at: string
}

export function EngagementHeatmap({ channel }: EngagementHeatmapProps) {
    const [students, setStudents] = useState<StudentPresence[]>([])
    const [now, setNow] = useState(Date.now())

    // Update timer every second for relative time display
    useEffect(() => {
        const interval = setInterval(() => setNow(Date.now()), 1000)
        return () => clearInterval(interval)
    }, [])

    useEffect(() => {
        if (!channel) return

        const updateState = () => {
            const state = channel.presenceState<StudentPresence>()
            const presenceList: StudentPresence[] = []

            Object.values(state).forEach(presences => {
                // Use the most recent presence for a user if valid
                const p = presences[0]
                if (p) presenceList.push(p)
            })

            // Sorting Logic from Requirements:
            // 1. 'AWAY' (Red) -> First
            // 2. 'IDLE' (Yellow) -> Second
            // 3. 'ONLINE' (Green) -> Last
            // 4. Within same status: Longest duration first

            const sortedList = presenceList.sort((a, b) => {
                const getPriority = (status: PresenceStatus) => {
                    if (status === 'AWAY') return 0
                    if (status === 'IDLE') return 1
                    return 2 // ONLINE
                }

                const scoreA = getPriority(a.status)
                const scoreB = getPriority(b.status)

                // 1. Status Priority (Ascending: 0 -> 1 -> 2)
                if (scoreA !== scoreB) {
                    return scoreA - scoreB
                }

                // 2. Duration Priority (Older timestamp = Longer duration = First)
                // Ascending timestamp
                return new Date(a.online_at).getTime() - new Date(b.online_at).getTime()
            })

            setStudents(sortedList)
        }

        channel.on('presence', { event: 'sync' }, () => {
            console.log('🔄 [Heatmap] Presence Sync')
            updateState()
        })
        channel.on('presence', { event: 'join' }, ({ key, newPresences }) => {
            console.log('➕ [Heatmap] User Joined:', newPresences)
            updateState()
        })
        channel.on('presence', { event: 'leave' }, ({ key, leftPresences }) => {
            console.log('➖ [Heatmap] User Left:', leftPresences)
            updateState()
        })

        // Initial check
        console.log(`🔍 [Heatmap] Initial Check for ${channel.topic}`)
        updateState()

        // Fallback Poller: If we missed the 'sync' event because this component
        // mounted after the channel was already live, we might have empty state initially.
        // We poll the local state buffer every 2 seconds to ensure we catch it.
        const interval = setInterval(() => {
            console.log('💓 [Heatmap] Polling State Buffer...')
            updateState()
        }, 2000)

        return () => clearInterval(interval)

    }, [channel])

    // Helper to format duration
    const getDuration = (timestamp: string) => {
        const start = new Date(timestamp).getTime()
        const diff = Math.max(0, now - start)
        const minutes = Math.floor(diff / 60000)
        const seconds = Math.floor((diff % 60000) / 1000)

        if (minutes > 0) return `${minutes}m ${seconds}s`
        return `${seconds}s`
    }

    if (students.length === 0) {
        return (
            <div className="text-center py-10 bg-gray-50 rounded-xl border border-gray-100 mb-6">
                <User className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                <h3 className="text-sm font-medium text-gray-900">Waiting for students...</h3>
                <p className="text-xs text-gray-500">No one is currently connected.</p>
            </div>
        )
    }

    return (
        <Card className="bg-white border-gray-200 p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                    <Eye className="w-5 h-5 text-indigo-600" />
                    Engagement Heatmap
                </h2>
                <div className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full border border-gray-200">
                    {students.length} Active
                </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
                {students.map((student) => {
                    let borderColor = 'border-emerald-200'
                    let bgColor = 'bg-emerald-50'
                    let textColor = 'text-emerald-700'
                    let icon = <Eye className="w-3 h-3" />
                    let statusLabel = 'Focused' // ONLINE

                    if (student.status === 'AWAY') {
                        borderColor = 'border-rose-200'
                        bgColor = 'bg-rose-50'
                        textColor = 'text-rose-700'
                        icon = <EyeOff className="w-3 h-3" />
                        statusLabel = 'Away'
                    } else if (student.status === 'IDLE') {
                        borderColor = 'border-amber-200'
                        bgColor = 'bg-amber-50'
                        textColor = 'text-amber-700'
                        icon = <AlertTriangle className="w-3 h-3" />
                        statusLabel = 'Idle'
                    }

                    const duration = getDuration(student.online_at)

                    return (
                        <div
                            key={student.user_id}
                            className={`
                                relative p-3 rounded-xl border-2 transition-all duration-300
                                ${borderColor} ${bgColor} flex flex-col items-center justify-center text-center
                                ${student.status === 'AWAY' ? 'shadow-sm animate-pulse' : ''}
                            `}
                        >
                            <div className={`w-8 h-8 rounded-full mb-2 flex items-center justify-center ${student.status === 'ONLINE' ? 'bg-white' : 'bg-white/50'}`}>
                                <User className={`w-4 h-4 ${textColor}`} />
                            </div>

                            <span className={`text-sm font-bold truncate w-full ${textColor} mb-0.5`}>
                                {student.full_name?.split(' ')[0] || 'Student'}
                            </span>

                            {/* Duration Timer */}
                            <div className={`flex items-center gap-1 text-[10px] font-medium uppercase tracking-wide opacity-80 ${textColor}`}>
                                <Clock className="w-3 h-3" />
                                {duration}
                            </div>

                            <div className={`absolute top-2 right-2 ${textColor} opacity-50`}>
                                {icon}
                            </div>
                        </div>
                    )
                })}
            </div>
        </Card>
    )
}
