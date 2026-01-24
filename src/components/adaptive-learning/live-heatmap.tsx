"use client"

import { useEffect, useState } from "react"
import { createBrowserClient } from "@supabase/ssr"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"
// import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

interface Student {
    id: string
    full_name: string
    roll_number: string
}

interface Lesson {
    id: number
    name: string
    sequence: number
}

interface MasteryRecord {
    student_id: string
    lesson_id: number
    current_mastery_score: number
}

interface LiveHeatmapProps {
    students: Student[]
    lessons: Lesson[]
    initialMastery: MasteryRecord[]
}

export function LiveHeatmap({ students, lessons, initialMastery }: LiveHeatmapProps) {
    // 1. Transform initial data into a quick lookup map: [studentId][lessonId] = score
    const [masteryMap, setMasteryMap] = useState<Record<string, Record<number, number>>>({})
    const [lastUpdate, setLastUpdate] = useState<string | null>(null)

    useEffect(() => {
        const map: Record<string, Record<number, number>> = {}
        initialMastery.forEach(record => {
            if (!map[record.student_id]) map[record.student_id] = {}
            map[record.student_id][record.lesson_id] = record.current_mastery_score
        })
        setMasteryMap(map)
    }, [initialMastery])

    // 2. Setup Supabase Realtime Subscription
    useEffect(() => {
        const supabase = createBrowserClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
        )

        console.log("📡 Connecting to Live Analytics Stream...")

        const channel = supabase
            .channel('live-mastery-updates')
            .on(
                'postgres_changes',
                {
                    event: 'UPDATE', // Listen for updates
                    schema: 'public',
                    table: 'student_mastery'
                },
                (payload) => {
                    const newRecord = payload.new as MasteryRecord
                    console.log("🔔 Realtime Update:", newRecord)

                    // Flash update effect could be added here
                    setLastUpdate(`Update received for ${newRecord.student_id.slice(0, 4)}...`)

                    setMasteryMap(prev => ({
                        ...prev,
                        [newRecord.student_id]: {
                            ...(prev[newRecord.student_id] || {}),
                            [newRecord.lesson_id]: newRecord.current_mastery_score
                        }
                    }))
                }
            )
            .subscribe()

        return () => {
            supabase.removeChannel(channel)
        }
    }, [])

    const getCellColor = (score: number | undefined) => {
        if (score === undefined) return "bg-gray-100 text-gray-300" // Not started
        if (score >= 70) return "bg-green-500 text-white"
        if (score >= 40) return "bg-yellow-400 text-yellow-900"
        return "bg-red-400 text-white"
    }

    return (
        <Card className="w-full">
            <CardHeader>
                <div className="flex justify-between items-center">
                    <div>
                        <CardTitle>Class Performance Heatmap</CardTitle>
                        <CardDescription>Real-time mastery tracking across all topics</CardDescription>
                    </div>
                    <div className="flex gap-2 text-xs font-medium">
                        <Badge variant="outline" className="bg-red-400 text-white border-none">Needs Help (&lt;40%)</Badge>
                        <Badge variant="outline" className="bg-yellow-400 text-yellow-900 border-none">Progressing (40-70%)</Badge>
                        <Badge variant="outline" className="bg-green-500 text-white border-none">Mastered (&gt;70%)</Badge>
                    </div>
                </div>
                {lastUpdate && <p className="text-xs text-blue-500 animate-pulse">{lastUpdate}</p>}
            </CardHeader>
            <CardContent>
                <div className="rounded-md border">
                    <ScrollArea className="w-full whitespace-nowrap">
                        <div className="flex w-max space-x-4 p-4">
                            {/* Grid Container */}
                            <div className="grid" style={{ gridTemplateColumns: `150px repeat(${lessons.length}, 40px)` }}>
                                {/* Header Row */}
                                <div className="font-bold text-gray-500 sticky left-0 bg-white z-10 p-2">Student</div>
                                {lessons.map(lesson => (
                                    <div key={lesson.id} className="text-xs text-center p-1 -rotate-45 origin-bottom-left w-10 overflow-hidden text-ellipsis h-24 flex items-end justify-center" title={lesson.name}>
                                        {lesson.sequence}
                                    </div>
                                ))}

                                {/* Data Rows */}
                                {students.map(student => (
                                    <>
                                        {/* Student Name */}
                                        <div key={`name-${student.id}`} className="sticky left-0 bg-white z-10 p-2 text-sm font-medium border-t flex items-center justify-between">
                                            <span className="truncate w-28" title={student.full_name}>{student.full_name}</span>
                                            <span className="text-xs text-gray-400">{student.roll_number}</span>
                                        </div>

                                        {/* Score Cells */}
                                        {lessons.map(lesson => {
                                            const score = masteryMap[student.id]?.[lesson.id]
                                            return (
                                                <div
                                                    key={`${student.id}-${lesson.id}`}
                                                    className={cn(
                                                        "border-t border-l h-10 flex items-center justify-center text-xs font-bold transition-colors duration-500",
                                                        getCellColor(score)
                                                    )}
                                                    title={`Score: ${score}%`}
                                                >
                                                    {score !== undefined ? Math.round(score) : '-'}
                                                </div>
                                            )
                                        })}
                                    </>
                                ))}
                            </div>
                        </div>
                        <ScrollBar orientation="horizontal" />
                    </ScrollArea>
                </div>
            </CardContent>
        </Card>
    )
}
