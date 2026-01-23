"use client"

import { useState, useTransition } from "react"
import { Button } from "@/components/ui/button"
import { Loader2, Sparkles } from "lucide-react"
import { generateAdaptiveHomework } from "@/app/actions/homework-actions"
import { useRouter } from "next/navigation"

interface StartHomeworkButtonProps {
    studentId: string
    lessonId: number
}

export function StartHomeworkButton({ studentId, lessonId }: StartHomeworkButtonProps) {
    const [isPending, startTransition] = useTransition()
    const [error, setError] = useState<string | null>(null)
    const router = useRouter()

    const handleStart = () => {
        setError(null)
        startTransition(async () => {
            const result = await generateAdaptiveHomework(studentId, lessonId)

            if (result.status === 'OK' && result.homeworkId) {
                router.push(`/dashboard/assignments/homework/${result.homeworkId}`)
            } else {
                setError(result.message || 'Failed to generate homework')
            }
        })
    }

    return (
        <div className="space-y-3">
            <Button
                onClick={handleStart}
                disabled={isPending}
                size="lg"
                className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 gap-2 text-lg py-6"
            >
                {isPending ? (
                    <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Generating Your Questions...
                    </>
                ) : (
                    <>
                        <Sparkles className="w-5 h-5" />
                        Begin Practice
                    </>
                )}
            </Button>

            {error && (
                <p className="text-sm text-red-500 text-center">{error}</p>
            )}
        </div>
    )
}
