"use client"

import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { BookOpen } from "lucide-react"

interface SubjectCardProps {
    id: number
    name: string
    isActive: boolean
    onClick: () => void
}

export function SubjectCard({ id, name, isActive, onClick }: SubjectCardProps) {
    return (
        <Card
            className={cn(
                "cursor-pointer transition-all hover:bg-slate-50 hover:shadow-md",
                isActive ? 'ring-2 ring-indigo-500 border-indigo-500 bg-indigo-50/50' : ''
            )}
            onClick={onClick}
        >
            <CardContent className="p-6 flex flex-col items-center justify-center text-center gap-3">
                <div className={cn(
                    "p-3 rounded-full",
                    isActive ? "bg-indigo-100 text-indigo-600" : "bg-gray-100 text-gray-500"
                )}>
                    <BookOpen className="h-6 w-6" />
                </div>
                <h3 className={cn(
                    "font-semibold text-lg",
                    isActive ? "text-indigo-900" : "text-gray-700"
                )}>
                    {name}
                </h3>
            </CardContent>
        </Card>
    )
}
