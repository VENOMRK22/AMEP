"use client"

import { useState } from "react"
import { SubjectCard } from "./subject-card"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Play, CheckCircle, Circle, AlertCircle, Lock } from "lucide-react"
import { cn } from "@/lib/utils"
import { useRouter } from "next/navigation"

// Types
type Subject = {
    id: number
    name: string
    sequence: number
}

type Lesson = {
    id: number
    name: string
    sequence: number
    unit_name: string | null
    mastery_score: number
    isLocked?: boolean
    missingPrereqs?: string[]
}

interface TopicSelectionProps {
    standard: string
    medium: string
    subjects: Subject[]
    lessonsBySubject: Record<number, Lesson[]>
}

export function TopicSelection({ standard, medium, subjects, lessonsBySubject }: TopicSelectionProps) {
    const [selectedSubjectId, setSelectedSubjectId] = useState<number | null>(subjects[0]?.id || null)
    const router = useRouter()

    const selectedSubject = subjects.find(s => s.id === selectedSubjectId)
    const currentLessons = selectedSubjectId ? (lessonsBySubject[selectedSubjectId] || []) : []

    // Group lessons by unit if applicable, otherwise just list
    // For simplicity, flat list for now, or grouped by unit if unit_name exists

    const startPractice = (lessonId: number) => {
        // In Part 2, this will trigger the server action. 
        // For now, it's a placeholder.
        console.log("Starting practice for lesson:", lessonId)
        alert(`Starting practice for Lesson ID: ${lessonId}`)
    }

    const getMasteryColor = (score: number) => {
        if (score >= 80) return "text-yellow-600" // Gold
        if (score > 0) return "text-orange-600" // In Progress
        return "text-[#214444]/30" // Not Started
    }

    const getMasteryBadge = (score: number) => {
        if (score >= 80) return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100 border-yellow-200">Mastered</Badge>
        if (score > 0) return <Badge className="bg-orange-100 text-orange-800 hover:bg-orange-100 border-orange-200">In Progress</Badge>
        return <Badge variant="outline" className="text-[#214444]/60 border-[#214444]/20">Not Started</Badge>
    }

    return (
        <div className="space-y-8">
            {/* Header */}
            <div>
                <h2 className="text-2xl font-bold tracking-tight text-[#214444]">My Learning Path</h2>
                <p className="text-[#214444]/70">
                    {standard} Grade • {medium.charAt(0).toUpperCase() + medium.slice(1)} Medium
                </p>
            </div>

            {/* Subject Selection */}
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {subjects.map(subject => (
                    <SubjectCard
                        key={subject.id}
                        id={subject.id}
                        name={subject.name}
                        isActive={selectedSubjectId === subject.id}
                        onClick={() => setSelectedSubjectId(subject.id)}
                    />
                ))}
            </div>

            {/* Chapter List */}
            {selectedSubject && (
                <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="flex items-center justify-between">
                        <h3 className="text-xl font-semibold text-[#214444]">
                            Chapters in {selectedSubject.name}
                        </h3>
                        <span className="text-sm text-[#214444]/60">
                            {currentLessons.length} Chapters
                        </span>
                    </div>

                    <div className="grid gap-4">
                        {currentLessons.map((lesson) => (
                            <Card key={lesson.id} className={cn(
                                "transition-all duration-200 border-[#214444]/10 bg-white",
                                lesson.isLocked ? "opacity-75 bg-gray-50 border-dashed" : "hover:shadow-md"
                            )}>
                                <CardContent className="p-4 flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className={cn("mt-1", lesson.isLocked ? "text-gray-400" : getMasteryColor(lesson.mastery_score))}>
                                            {lesson.isLocked ? <Lock className="w-6 h-6" /> :
                                                lesson.mastery_score >= 80 ? <CheckCircle className="w-6 h-6" /> :
                                                    lesson.mastery_score > 0 ? <AlertCircle className="w-6 h-6" /> :
                                                        <Circle className="w-6 h-6" />}
                                        </div>
                                        <div>
                                            <h4 className={cn("font-semibold text-base leading-tight", lesson.isLocked ? "text-gray-500" : "text-[#214444]")}>
                                                {lesson.sequence}. {lesson.name}
                                            </h4>
                                            {lesson.isLocked ? (
                                                <p className="text-xs text-red-500 mt-1 font-medium flex gap-1 items-center">
                                                    Required: {lesson.missingPrereqs?.[0]} {lesson.missingPrereqs && lesson.missingPrereqs.length > 1 && `+${lesson.missingPrereqs.length - 1} more`}
                                                </p>
                                            ) : (
                                                lesson.unit_name && (
                                                    <p className="text-xs text-[#214444]/50 mt-1">{lesson.unit_name}</p>
                                                )
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-4">
                                        <div className="hidden sm:block">
                                            {!lesson.isLocked && getMasteryBadge(lesson.mastery_score)}
                                            {lesson.isLocked && <Badge variant="outline" className="bg-gray-100 text-gray-500 border-gray-200">Locked</Badge>}
                                        </div>
                                        <Button
                                            size="sm"
                                            disabled={lesson.isLocked}
                                            onClick={() => router.push(`/dashboard/adaptive-learning/practice?lessonId=${lesson.id}`)}
                                            className={cn(
                                                "gap-2",
                                                lesson.isLocked 
                                                    ? "bg-gray-200 text-gray-400 hover:bg-gray-200 cursor-not-allowed"
                                                    : lesson.mastery_score >= 80 
                                                        ? "bg-[#214444] hover:bg-[#214444]/90 text-[#EFE8D8]" 
                                                        : "bg-teal-700 hover:bg-teal-800 text-white"
                                            )}
                                        >
                                            {lesson.isLocked ? <Lock className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                                            {lesson.isLocked ? "Locked" : lesson.mastery_score > 0 ? "Continue" : "Start"}
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}

                        {currentLessons.length === 0 && (
                            <div className="text-center py-12 text-gray-500 bg-gray-50 rounded-lg border border-dashed">
                                No chapters found for this subject.
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}
