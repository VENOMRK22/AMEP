"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Trophy, Star, Medal, Zap } from "lucide-react"

interface GamificationStats {
    level: number
    currentXP: number
    xpToNextLevel: number
    totalXP: number
    progressPercentage: number
    badges: any[]
}

export function GamificationSummary({ stats, profileName }: { stats: GamificationStats, profileName: string }) {
    if (!stats) return null

    // Level Titles (Mock Logic)
    const getLevelTitle = (lvl: number) => {
        if (lvl >= 50) return "Grand Master"
        if (lvl >= 25) return "Expert Learner"
        if (lvl >= 10) return "Knowledge Seeker"
        if (lvl >= 5) return "Rising Star"
        return "Novice Explorer"
    }

    return (
        <Card className="bg-gradient-to-br from-indigo-900 to-purple-900 border-none shadow-xl text-white overflow-hidden relative">
            {/* Background Decorations */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-purple-500/20 rounded-full blur-2xl translate-y-1/2 -translate-x-1/2" />

            <CardContent className="p-6 relative z-10 flex flex-col md:flex-row gap-6 items-center">
                
                {/* Level Circle */}
                <div className="relative shrink-0">
                    <div className="w-24 h-24 rounded-full bg-gradient-to-br from-yellow-400 to-amber-600 flex items-center justify-center shadow-lg border-4 border-white/20">
                        <div className="text-center">
                            <span className="block text-xs font-bold text-amber-900 uppercase tracking-wider">Level</span>
                            <span className="block text-4xl font-extrabold text-white leading-none">{stats.level}</span>
                        </div>
                    </div>
                    <div className="absolute -bottom-2 -right-2 bg-indigo-600 rounded-full p-2 border-4 border-indigo-900">
                        <Trophy className="w-5 h-5 text-yellow-300" />
                    </div>
                </div>

                {/* Progress & Stats */}
                <div className="flex-1 space-y-3 w-full">
                    <div>
                        <h2 className="text-2xl font-bold flex items-center gap-2">
                            {profileName}
                            <span className="text-sm font-normal text-indigo-200 px-2 py-0.5 bg-white/10 rounded-full border border-white/20">
                                {getLevelTitle(stats.level)}
                            </span>
                        </h2>
                        <div className="flex justify-between text-sm text-indigo-200 mt-1">
                            <span>{stats.currentXP} XP</span>
                            <span>{stats.xpToNextLevel} XP to Level {stats.level + 1}</span>
                        </div>
                    </div>

                    <div className="relative h-4 w-full bg-black/30 rounded-full overflow-hidden border border-white/10">
                        <div 
                            className="h-full bg-gradient-to-r from-yellow-400 via-amber-500 to-orange-500 transition-all duration-1000 ease-out"
                            style={{ width: `${stats.progressPercentage}%` }}
                        />
                         {/* Shine effect */}
                        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-white/20 to-transparent pointer-events-none" />
                    </div>
                </div>

                {/* Badges Preview */}
                <div className="shrink-0 flex gap-2">
                    {stats.badges && stats.badges.length > 0 ? (
                        stats.badges.slice(0, 3).map((b, i) => (
                            <div key={i} className="flex flex-col items-center gap-1 group cursor-pointer">
                                <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center border border-white/20 group-hover:bg-white/20 transition-colors">
                                    <span className="text-2xl" role="img" aria-label="badge">
                                        {/* Fallback icon if no specific icon in DB */}
                                        {b.badges?.icon || '🏅'}
                                    </span>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="text-center px-4 py-2 bg-white/5 rounded-lg border border-dashed border-white/10">
                            <Medal className="w-6 h-6 text-white/30 mx-auto mb-1" />
                            <p className="text-xs text-indigo-300">No badges yet</p>
                        </div>
                    )}
                     {stats.badges && stats.badges.length > 3 && (
                        <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center border border-white/10 text-xs font-bold text-indigo-200">
                            +{stats.badges.length - 3}
                        </div>
                    )}
                </div>

            </CardContent>
        </Card>
    )
}
