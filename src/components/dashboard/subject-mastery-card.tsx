'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { BookOpen } from 'lucide-react'

type SubjectScore = {
    subject: string
    score: number // 0-100
    color: string
}

export function SubjectMasteryCard({ scores }: { scores: SubjectScore[] }) {
    // Default subjects if empty, just to look good locally if no data
    const displayScores = scores.length > 0 ? scores : [
        { subject: 'Mathematics', score: 0, color: '#f59e0b' },
        { subject: 'Science', score: 0, color: '#3b82f6' },
        { subject: 'English', score: 0, color: '#10b981' },
        { subject: 'History', score: 0, color: '#f97316' },
        { subject: 'Geography', score: 0, color: '#8b5cf6' },
    ]

    return (
        <Card className="border-none shadow-sm bg-white">
            <CardHeader className="pb-2">
                <div className="flex items-center gap-2 text-gray-700">
                    <BookOpen className="w-5 h-5" />
                    <h3 className="font-semibold text-lg tracking-tight uppercase text-gray-500">Subject Mastery Scores</h3>
                </div>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6 pt-4">
                    {displayScores.map((item, idx) => (
                        <div key={idx} className="flex flex-col items-center justify-center p-4 bg-gray-50/50 rounded-xl hover:bg-gray-50 transition-colors">
                            <h4 className="font-medium text-gray-700 mb-4">{item.subject}</h4>
                            <div className="relative w-24 h-24">
                                <CircularProgress percentage={item.score} color={item.color} />
                            </div>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    )
}

function CircularProgress({ percentage, color }: { percentage: number, color: string }) {
    const radius = 35
    const circumference = 2 * Math.PI * radius
    const strokeDashoffset = circumference - (percentage / 100) * circumference

    return (
        <div className="relative flex items-center justify-center w-full h-full">
            <svg className="transform -rotate-90 w-full h-full" viewBox="0 0 100 100">
                <circle
                    cx="50"
                    cy="50"
                    r={radius}
                    stroke="#e5e7eb"
                    strokeWidth="8"
                    fill="transparent"
                />
                <circle
                    cx="50"
                    cy="50"
                    r={radius}
                    stroke={color}
                    strokeWidth="8"
                    fill="transparent"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                    className="transition-all duration-1000 ease-out"
                />
            </svg>
            <span className="absolute text-xl font-bold text-gray-800">
                {percentage}%
            </span>
        </div>
    )
}
