'use client'

import { useEffect, useState, useRef } from 'react'
import { RealtimeChannel } from '@supabase/supabase-js'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Activity, BrainCircuit } from 'lucide-react'

// Exponential Moving Average Factor
const ALPHA = 0.2

export function ConfusionMonitor({
    channel,
    sessionId
}: {
    channel: RealtimeChannel | null
    sessionId: string
}) {
    const [history, setHistory] = useState<{ time: string, score: number }[]>([])
    const [currentAvg, setCurrentAvg] = useState(0)
    const scoresRef = useRef<Record<string, number>>({})
    const prevAvgRef = useRef<number>(0)
    const [activeStudents, setActiveStudents] = useState(0)

    useEffect(() => {
        if (!channel) return

        console.log("🧠 Confusion Monitor: Subscribing to telemetry...")

        const subscription = channel.on('broadcast', { event: 'telemetry' }, (event) => {
            // Validate Payload
            if (event.payload && typeof event.payload.score === 'number' && event.payload.userId) {
                // Update latest score for this student
                scoresRef.current[event.payload.userId] = event.payload.score

                // Pruning logic could go here (remove students who haven't sent data in >10s)
            }
        }).subscribe()

        // Aggegation Loop (Every 2 seconds)
        const interval = setInterval(() => {
            const scores = Object.values(scoresRef.current)
            const count = scores.length

            setActiveStudents(count)

            if (count === 0) {
                // No data, decay to zero
                prevAvgRef.current = prevAvgRef.current * (1 - ALPHA)
            } else {
                const rawAvg = scores.reduce((a, b) => a + b, 0) / count
                // EMA Smoothing: New = Alpha * Raw + (1 - Alpha) * Old
                prevAvgRef.current = (ALPHA * rawAvg) + ((1 - ALPHA) * prevAvgRef.current)
            }

            const smoothedScore = Math.round(prevAvgRef.current)
            setCurrentAvg(smoothedScore)

            setHistory(prev => {
                const now = new Date()
                const timeStr = `${now.getHours()}:${now.getMinutes()}:${now.getSeconds()}`
                const newData = [...prev, { time: timeStr, score: smoothedScore }]
                // Keep last 20 points
                if (newData.length > 20) return newData.slice(newData.length - 20)
                return newData
            })

        }, 2000)

        return () => {
            clearInterval(interval)
            channel.unsubscribe()
        }
    }, [channel])

    // Determine Zone Color
    const getZoneColor = (score: number) => {
        if (score > 60) return '#ef4444' // Red (High Confusion)
        if (score > 30) return '#f59e0b' // Yellow (Moderate)
        return '#10b981' // Green (Clear)
    }

    const strokeColor = getZoneColor(currentAvg)

    return (
        <Card className="w-full border-indigo-50 shadow-sm overflow-hidden">
            <CardHeader className="pb-2 bg-slate-50 border-b border-slate-100">
                <div className="flex justify-between items-center">
                    <CardTitle className="text-sm font-medium flex items-center gap-2 text-slate-700">
                        <BrainCircuit className="w-4 h-4 text-indigo-500" />
                        Live Cognitive Load
                    </CardTitle>
                    <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-400 font-mono">
                            N={activeStudents}
                        </span>
                        <div className={`px-2 py-0.5 rounded textxs font-bold text-white transition-colors duration-500`} style={{ backgroundColor: strokeColor }}>
                            {currentAvg}%
                        </div>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="p-0 h-[120px] bg-white relative">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={history}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <YAxis hide domain={[0, 100]} />
                        <XAxis hide dataKey="time" />
                        <Tooltip
                            contentStyle={{ borderRadius: '8px', fontSize: '12px' }}
                            itemStyle={{ color: '#1e293b' }}
                        />
                        <Line
                            type="monotone"
                            dataKey="score"
                            stroke={strokeColor}
                            strokeWidth={3}
                            dot={false}
                            animationDuration={500}
                        />
                    </LineChart>
                </ResponsiveContainer>

                {/* Overlay Gradient for nicer look */}
                <div className="absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-white/50 to-transparent pointer-events-none" />
            </CardContent>
        </Card>
    )
}
