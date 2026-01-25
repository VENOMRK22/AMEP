"use client"

import { Ghost, AlertTriangle, AlertCircle, ShieldAlert } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import Link from "next/link"

interface GhostHunterBadgeProps {
    decayFactor: number
    daysSincePractice: number
    lessonName: string
    lessonId: number
}

export function GhostHunterBadge({ decayFactor, daysSincePractice, lessonName, lessonId }: GhostHunterBadgeProps) {
    // Determine status level
    let level: 'NONE' | 'WARNING' | 'DANGER' | 'CRITICAL' = 'NONE'
    let message = ''
    let Icon = Ghost
    let alertVariant: 'default' | 'destructive' = 'default'
    let bgColor = ''
    let textColor = ''

    if (decayFactor >= 0.9) {
        return null // No warning needed
    } else if (decayFactor >= 0.7) {
        level = 'WARNING'
        message = 'Review recommended soon'
        Icon = AlertCircle
        alertVariant = 'default'
        bgColor = 'bg-yellow-50 dark:bg-yellow-950'
        textColor = 'text-yellow-800 dark:text-yellow-200'
    } else if (decayFactor >= 0.5) {
        level = 'DANGER'
        message = 'Knowledge fading! Review needed'
        Icon = AlertTriangle
        alertVariant = 'destructive'
        bgColor = 'bg-orange-50 dark:bg-orange-950'
        textColor = 'text-orange-800 dark:text-orange-200'
    } else {
        level = 'CRITICAL'
        message = '👻 Ghost Hunter Alert! Knowledge at risk'
        Icon = ShieldAlert
        alertVariant = 'destructive'
        bgColor = 'bg-red-50 dark:bg-red-950'
        textColor = 'text-red-800 dark:text-red-200'
    }

    const retentionPercentage = Math.round(decayFactor * 100)

    return (
        <Alert variant={alertVariant} className={`${bgColor} border-2`}>
            <Icon className="h-5 w-5" />
            <AlertTitle className="flex items-center justify-between">
                <span>{lessonName}</span>
                <span className={`text-sm font-mono ${textColor}`}>
                    {retentionPercentage}% retained
                </span>
            </AlertTitle>
            <AlertDescription className="space-y-3">
                <div>
                    <p className="mb-2">{message}</p>
                    <p className="text-sm text-muted-foreground">
                        Last practiced: <strong>{daysSincePractice} days ago</strong>
                    </p>
                </div>

                <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                        <span>Knowledge Retention</span>
                        <span className="font-semibold">{retentionPercentage}%</span>
                    </div>
                    <Progress 
                        value={retentionPercentage} 
                        className={`h-2 ${
                            level === 'CRITICAL' ? '[&>div]:bg-red-500' :
                            level === 'DANGER' ? '[&>div]:bg-orange-500' :
                            '[&>div]:bg-yellow-500'
                        }`}
                    />
                </div>

                <Button 
                    asChild 
                    size="sm" 
                    className="w-full"
                    variant={level === 'CRITICAL' || level === 'DANGER' ? 'destructive' : 'outline'}
                >
                    <Link href={`/dashboard/adaptive-learning/practice?lesson=${lessonId}`}>
                        🎯 Review Now
                    </Link>
                </Button>
            </AlertDescription>
        </Alert>
    )
}

// Compact version for dashboard cards
export function GhostHunterCompact({ decayFactor, daysSincePractice }: { decayFactor: number, daysSincePractice: number }) {
    if (decayFactor >= 0.9) return null

    const retentionPercentage = Math.round(decayFactor * 100)
    
    let color = 'text-yellow-500'
    if (decayFactor < 0.5) color = 'text-red-500'
    else if (decayFactor < 0.7) color = 'text-orange-500'

    return (
        <div className={`flex items-center gap-2 text-sm ${color}`}>
            <Ghost className="h-4 w-4" />
            <span className="font-medium">{retentionPercentage}%</span>
            <span className="text-xs text-muted-foreground">
                ({daysSincePractice}d ago)
            </span>
        </div>
    )
}
