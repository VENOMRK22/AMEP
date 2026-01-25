"use client"

import { Trophy, Star, Zap, Award } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"

interface GamificationStatsProps {
    level: number
    currentXP: number
    xpToNextLevel: number
    totalXP: number
    progressPercentage: number
    badges: Array<{
        badge_id: string
        earned_at: string
        badges: {
            name: string
            icon: string
            rarity: string
        }
    }>
}

export function GamificationStats({
    level,
    currentXP,
    xpToNextLevel,
    totalXP,
    progressPercentage,
    badges
}: GamificationStatsProps) {
    const rarityColors = {
        COMMON: 'bg-gray-100 text-gray-800 border-gray-300',
        RARE: 'bg-blue-100 text-blue-800 border-blue-300',
        EPIC: 'bg-purple-100 text-purple-800 border-purple-300',
        LEGENDARY: 'bg-yellow-100 text-yellow-800 border-yellow-300'
    }
    
    return (
        <div className="space-y-4">
            {/* Level and XP Card */}
            <Card className="border-2 border-indigo-100 bg-gradient-to-br from-indigo-50 to-white">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Trophy className="h-5 w-5 text-indigo-600" />
                        <span>Level {level}</span>
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    {/* XP Progress Bar */}
                    <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-600">XP Progress</span>
                            <span className="font-semibold text-indigo-600">
                                {currentXP} / {xpToNextLevel}
                            </span>
                        </div>
                        <Progress 
                            value={progressPercentage} 
                            className="h-3 [&>div]:bg-gradient-to-r [&>div]:from-indigo-500 [&>div]:to-purple-500"
                        />
                        <p className="text-xs text-gray-500">
                            {xpToNextLevel - currentXP} XP until Level {level + 1}
                        </p>
                    </div>
                    
                    {/* Total XP */}
                    <div className="flex items-center justify-between pt-2 border-t">
                        <span className="text-sm text-gray-600 flex items-center gap-1">
                            <Zap className="h-4 w-4 text-yellow-500" />
                            Total XP Earned
                        </span>
                        <span className="text-lg font-bold text-indigo-600">
                            {totalXP.toLocaleString()}
                        </span>
                    </div>
                </CardContent>
            </Card>
            
            {/* Badges Card */}
            {badges.length > 0 && (
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Award className="h-5 w-5 text-yellow-600" />
                            <span>Badges ({badges.length})</span>
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-2 gap-3">
                            {badges.slice(0, 6).map((badge) => {
                                const rarity = badge.badges.rarity as keyof typeof rarityColors
                                return (
                                    <div
                                        key={badge.badge_id}
                                        className={`p-3 rounded-lg border-2 ${rarityColors[rarity]} flex items-center gap-2`}
                                    >
                                        <span className="text-2xl">{badge.badges.icon}</span>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-semibold truncate">
                                                {badge.badges.name}
                                            </p>
                                            <p className="text-xs opacity-75">{rarity}</p>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                        {badges.length > 6 && (
                            <p className="text-sm text-center text-gray-500 mt-3">
                                + {badges.length - 6} more badges
                            </p>
                        )}
                    </CardContent>
                </Card>
            )}
            
            {/* XP Tips */}
            <Card className="bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-200">
                <CardContent className="pt-4">
                    <div className="flex items-start gap-2">
                        <Star className="h-5 w-5 text-yellow-600 mt-0.5" />
                        <div className="text-sm space-y-1">
                            <p className="font-semibold text-yellow-900">Earn XP by:</p>
                            <ul className="text-yellow-800 space-y-0.5 ml-4">
                                <li>• Answering questions correctly (10-30 XP)</li>
                                <li>• Completing homework (50 XP)</li>
                                <li>• Building streaks (up to 50 XP bonus)</li>
                                <li>• Mastering topics (200 XP)</li>
                            </ul>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}

// Compact version for dashboard widget
export function LevelBadge({ level, xp }: { level: number, xp: number }) {
    return (
        <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-full text-sm font-semibold shadow-md">
            <Trophy className="h-4 w-4" />
            <span>Level {level}</span>
            <span className="opacity-75">•</span>
            <span className="opacity-90">{xp} XP</span>
        </div>
    )
}

// XP notification animation
export function XPGainAnimation({ xp }: { xp: number }) {
    return (
        <div className="fixed top-20 right-4 z-50 animate-in slide-in-from-right duration-500 fade-in">
            <div className="bg-gradient-to-r from-yellow-400 to-orange-400 text-white px-4 py-2 rounded-lg shadow-lg flex items-center gap-2">
                <Zap className="h-5 w-5" />
                <span className="font-bold">+{xp} XP</span>
            </div>
        </div>
    )
}
