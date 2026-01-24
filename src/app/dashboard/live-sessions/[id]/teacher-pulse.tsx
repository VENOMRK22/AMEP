'use client'

import { useState, useEffect } from 'react'
import { getClassPulse } from '../actions'
import { createClient } from '@/lib/supabase/client'
import { Activity, Gauge, Users, Zap, HelpCircle, AlertTriangle, CheckCircle, Info } from 'lucide-react'
import {
    HoverCard,
    HoverCardContent,
    HoverCardTrigger,
} from "@/components/ui/hover-card"

export function TeacherPulseSpeedometer({
    sessionId,
    channel
}: {
    sessionId: string,
    channel: any // Using any to avoid type complexity with RealtimeChannel import if not needed elsewhere
}) {
    const [stats, setStats] = useState({ score: 70, confidence: 'low', activeStudents: 0 })
    const [isLoading, setIsLoading] = useState(true)

    const fetchPulse = async () => {
        try {
            const data = await getClassPulse(sessionId)
            // @ts-ignore
            setStats(data)
        } catch (error) {
            console.error('Failed to fetch class pulse', error)
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        // Initial Fetch
        fetchPulse()

        if (!channel) return

        // 1. Setup Supabase Realtime Subscription (Database Events)
        // Reuse existing channel from PresenceProvider
        console.log('⚡ [Pulse] Attaching postgres_changes listener to shared channel')

        const subscription = channel
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'live_session_signals',
                    filter: `session_id=eq.${sessionId}`
                },
                (payload: any) => {
                    console.log('⚡ [Realtime] signal received:', payload)
                    fetchPulse()
                }
            )
        // Note: We don't call .subscribe() here because the channel is already managed by PresenceProvider

        // 2. Polling Fallback (5 seconds)
        const interval = setInterval(fetchPulse, 5000)

        return () => {
            // Clean up: We should ideally unbind the specific listener, but Supabase JS 
            // doesn't have a clean 'off' for a specific postgres_changes binding easily without ref.
            // Since the parent component unmounts and kills the channel, this is acceptable.
            clearInterval(interval)
        }
    }, [sessionId, channel])

    // Logic Zones
    let zoneColor = 'text-yellow-600'
    let ringColor = 'stroke-yellow-500'
    let message = 'Proceed with Caution'
    let icon = AlertTriangle
    let bgColor = 'bg-yellow-50'

    if (stats.score >= 70) {
        zoneColor = 'text-emerald-600'
        ringColor = 'stroke-emerald-500'
        message = 'Move to Next Topic'
        icon = CheckCircle
        bgColor = 'bg-emerald-50'
    } else if (stats.score <= 40) {
        zoneColor = 'text-rose-600'
        ringColor = 'stroke-rose-500'
        message = 'Stop! Explain Again'
        icon = Zap
        bgColor = 'bg-rose-50'
    }

    const Icon = icon

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">

            {/* Speedometer Visualization */}
            <div className="flex flex-col items-center relative">
                <HoverCard>
                    <HoverCardTrigger asChild>
                        <div className="relative w-48 h-24 overflow-hidden mb-2 cursor-help group">
                            <svg className="w-full h-full" viewBox="0 0 200 100">
                                {/* Background Path */}
                                <path d="M 20 100 A 80 80 0 0 1 180 100" className="stroke-gray-200 fill-none" strokeWidth="20" strokeLinecap="round" />

                                {/* Value Path */}
                                <path
                                    d="M 20 100 A 80 80 0 0 1 180 100"
                                    className={`${ringColor} fill-none transition-[stroke-dasharray] duration-1000 ease-out`}
                                    strokeWidth="20"
                                    strokeLinecap="round"
                                    strokeDasharray={`${(stats.score / 100) * 251} 251`} // 251 is approx length of arc
                                />
                            </svg>
                            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 text-4xl font-bold text-gray-900 group-hover:scale-110 transition-transform">
                                {stats.score}%
                            </div>
                            <div className="absolute top-2 right-12 opacity-0 group-hover:opacity-100 transition-opacity">
                                <Info className="w-5 h-5 text-gray-400" />
                            </div>
                        </div>
                    </HoverCardTrigger>
                    <HoverCardContent className="w-80 p-0 overflow-hidden shadow-xl border-indigo-100">
                        <div className="bg-indigo-600 p-4 text-white">
                            <h4 className="font-bold flex items-center gap-2">
                                <Activity className="w-4 h-4" />
                                Algorithm Logic
                            </h4>
                            <p className="text-indigo-100 text-xs mt-1">
                                The Understanding Score is a weighted composite index calculated in real-time.
                            </p>
                        </div>
                        <div className="p-4 space-y-4 text-sm">
                            {/* Dynamic Weight Badge */}
                            <div className="bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-md text-xs font-medium border border-indigo-100 mb-3">
                                ⚡ <strong>Active Mode:</strong> Lecture (Dynamic Weighting)
                                <div className="text-[10px] opacity-80 mt-0.5">Poll weight (30%) is temporarily redistributed until first quiz.</div>
                            </div>

                            <div className="flex items-center justify-between">
                                <span className="font-medium text-gray-600">Active Feedback (Sentiment)</span>
                                <span className="font-bold text-emerald-600">70%</span>
                            </div>
                            <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                                <div className="h-full bg-emerald-500 w-[70%]" />
                            </div>

                            <div className="flex items-center justify-between">
                                <span className="font-medium text-gray-600">Attention (Tab Active)</span>
                                <span className="font-bold text-indigo-600">30%</span>
                            </div>
                            <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                                <div className="h-full bg-indigo-500 w-[30%]" />
                            </div>

                            <div className="flex items-center justify-between opacity-50">
                                <span className="font-medium text-gray-600">Poll Accuracy</span>
                                <span className="font-bold text-gray-400">0% (Waiting)</span>
                            </div>
                            <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden opacity-50">
                                <div className="h-full bg-gray-400 w-0" />
                            </div>

                            <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 text-xs text-slate-500 space-y-2 mt-2">
                                <p className="flex gap-2">
                                    <span className="font-bold text-slate-700 shrink-0">Truth Serum:</span>
                                    <span>If tab is minimized, student gets 0 pts for Attention, but keeps their Sentiment score. No failure penalty.</span>
                                </p>
                                <p className="flex gap-2">
                                    <span className="font-bold text-slate-700 shrink-0">Decay Logic:</span>
                                    <span>Signals &gt; 5 mins old visually drift to Neutral.</span>
                                </p>
                            </div>
                        </div>
                    </HoverCardContent>
                </HoverCard>

                <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold uppercase ${bgColor} ${zoneColor}`}>
                    <Icon className="w-3 h-3" />
                    {message}
                </div>
            </div>

            {/* Stats & Confidence */}
            <div className="space-y-6">
                <div>
                    <h4 className="text-sm font-medium text-gray-500 mb-2">Data Confidence</h4>
                    <div className="flex items-center gap-2 bg-gray-50 border border-gray-100 p-2 rounded-lg inline-flex">
                        <div className={`w-2.5 h-2.5 rounded-full ${stats.confidence === 'high' ? 'bg-emerald-500 animate-pulse' : 'bg-gray-400'}`} />
                        <span className={`text-sm font-medium ${stats.confidence === 'high' ? 'text-emerald-700' : 'text-gray-600'}`}>
                            {stats.confidence === 'high' ? 'High Reliability' : 'Low Data (Waiting for students)'}
                        </span>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
                        <div className="text-2xl font-bold text-gray-900">{stats.activeStudents}</div>
                        <div className="text-xs text-gray-500 flex items-center gap-1">
                            <Users className="w-3 h-3" />
                            Active
                        </div>
                    </div>
                    <div className="bg-gray-50 rounded-xl p-3 border border-gray-100 opacity-50">
                        <div className="text-2xl font-bold text-gray-900">--</div>
                        <div className="text-xs text-gray-500 flex items-center gap-1">
                            <HelpCircle className="w-3 h-3" />
                            Poll Avg
                        </div>
                        {/* Placeholder */}
                    </div>
                </div>
            </div>
        </div>
    )
}
