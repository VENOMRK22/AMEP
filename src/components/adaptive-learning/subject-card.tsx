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
                "cursor-pointer transition-all hover:bg-[#EFE8D8]/50 hover:shadow-md",
                isActive ? 'ring-2 ring-[#214444] border-[#214444] bg-[#214444]/5' : ''
            )}
            onClick={onClick}
        >
            <CardContent className="p-6 flex flex-col items-center justify-center text-center gap-3">
                <div className={cn(
                    "p-3 rounded-full",
                    isActive ? "bg-[#214444] text-[#EFE8D8]" : "bg-gray-100 text-gray-500"
                )}>
                    <BookOpen className="h-6 w-6" />
                </div>
                <h3 className={cn(
                    "font-semibold text-lg",
                    isActive ? "text-[#214444]" : "text-gray-700"
                )}>
                    {name}
                </h3>
            </CardContent>
        </Card>
    )
}
