'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { BarChart, Users, CheckCircle, AlertTriangle, Square, X, RotateCcw } from 'lucide-react'
import { Progress } from '@/components/ui/progress'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Button } from '@/components/ui/button'
import type { PollQuestion } from './student-poll-overlay'

export type PollVote = {
    user: string
    question_id: number
    option_index: number
    is_correct: boolean
}

interface TeacherPollResultsProps {
    questions: PollQuestion[]
    votes: Record<number, PollVote[]> // Map<question_id, votes[]>
    totalStudents: number
    isActive: boolean
    onStop: () => void
    onClose: () => void
}

export function TeacherPollResults({ questions, votes, totalStudents, isActive, onStop, onClose }: TeacherPollResultsProps) {
    // Calculate aggregate stats
    const totalVotes = Object.values(votes).flat().length
    // Approximate unique students voted (assuming 1 vote per question per student, but logic below handles per-question)
    // Actually, we want "Active Participants" = unique users across all votes?
    const uniqueVoters = new Set(Object.values(votes).flat().map(v => v.user)).size

    // Accuracy
    const correctVotes = Object.values(votes).flat().filter(v => v.is_correct).length
    const accuracy = totalVotes > 0 ? Math.round((correctVotes / totalVotes) * 100) : 0

    return (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden flex flex-col h-full min-h-[400px]">
            {/* Header */}
            <div className="bg-indigo-50/50 p-6 border-b border-indigo-100 flex items-center justify-between">
                <div>
                    <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                        <BarChart className="w-5 h-5 text-indigo-600" />
                        {isActive ? "Live Poll Results" : "Final Poll Results"}
                    </h2>
                    <p className="text-sm text-gray-500">
                        {isActive ? "Real-time engagement" : "Completed session summary"}
                        {' '}from {questions.length} questions
                    </p>
                </div>
                <div className="flex items-center gap-6">
                    <div className="flex gap-4">
                        <div className="text-center">
                            <div className="text-2xl font-bold text-gray-900 leading-none">{uniqueVoters}</div>
                            <div className="text-xs text-gray-500 uppercase tracking-wide mt-1">Voted</div>
                        </div>
                        <div className="w-px bg-gray-200 h-10" />
                        <div className="text-center">
                            <div className={`text-2xl font-bold leading-none ${accuracy > 70 ? 'text-green-600' : accuracy > 40 ? 'text-yellow-600' : 'text-red-500'}`}>
                                {accuracy}%
                            </div>
                            <div className="text-xs text-gray-500 uppercase tracking-wide mt-1">Accuracy</div>
                        </div>
                    </div>

                    {/* Control Buttons */}
                    <div className="pl-6 border-l border-gray-200">
                        {isActive ? (
                            <Button
                                onClick={onStop}
                                variant="destructive"
                                size="sm"
                                className="shadow-red-100 shadow-md hover:bg-red-600"
                            >
                                <Square className="w-4 h-4 mr-2 fill-current" />
                                Stop Poll
                            </Button>
                        ) : (
                            <Button
                                onClick={onClose}
                                variant="outline"
                                size="sm"
                                className="border-gray-300 hover:bg-gray-50"
                            >
                                <X className="w-4 h-4 mr-2" />
                                Close Results
                            </Button>
                        )}
                    </div>
                </div>
            </div>

            {/* Questions Feed */}
            <ScrollArea className="flex-1 p-6">
                <div className="space-y-8">
                    {questions.map((q, qIdx) => {
                        const qVotes = votes[q.id] || []
                        const totalQVotes = qVotes.length
                        const qCorrect = qVotes.filter(v => v.is_correct).length
                        const qAccuracy = totalQVotes > 0 ? Math.round((qCorrect / totalQVotes) * 100) : 0

                        // Option distribution
                        const optionCounts = q.options.map((_, oIdx) => qVotes.filter(v => v.option_index === oIdx).length)
                        const maxVotes = Math.max(...optionCounts, 1) // Avoid div by 0

                        return (
                            <div key={q.id} className="space-y-3">
                                <div className="flex justify-between items-start">
                                    <h3 className="font-medium text-gray-900 max-w-2xl">
                                        <span className="text-gray-400 mr-2">Q{qIdx + 1}.</span>
                                        {q.text}
                                    </h3>
                                    <div className="flex items-center gap-2 text-sm font-mono">
                                        <span className={qAccuracy >= 50 ? 'text-green-600' : 'text-orange-500'}>
                                            {qAccuracy}% Correct
                                        </span>
                                        <span className="text-gray-300">|</span>
                                        <span className="text-gray-500">{totalQVotes} votes</span>
                                    </div>
                                </div>

                                {/* Option Bars */}
                                <div className="grid gap-2">
                                    {q.options.map((opt, oIdx) => {
                                        const count = optionCounts[oIdx]
                                        const percentage = totalQVotes > 0 ? Math.round((count / totalQVotes) * 100) : 0
                                        const isCorrect = oIdx === q.correct_index
                                        const isTopWrong = !isCorrect && count > (optionCounts[q.correct_index] || 0) && count > 0 // Highlight tricky distractors

                                        return (
                                            <div key={oIdx} className="relative group">
                                                {/* Background Bar */}
                                                <div className="absolute inset-0 bg-gray-50 rounded-md" />

                                                {/* Fill Bar */}
                                                <motion.div
                                                    initial={{ width: 0 }}
                                                    animate={{ width: `${percentage}%` }}
                                                    className={`
                                                        absolute inset-y-0 left-0 rounded-md opacity-20 transition-all
                                                        ${isCorrect ? 'bg-green-500' : isTopWrong ? 'bg-red-500' : 'bg-indigo-500'}
                                                    `}
                                                />

                                                <div className="relative px-3 py-2 flex justify-between items-center text-sm">
                                                    <div className="flex items-center gap-2">
                                                        <span className={`w-5 h-5 flex items-center justify-center rounded-full text-xs border ${isCorrect ? 'border-green-200 bg-green-50 text-green-700' : 'border-gray-200 text-gray-500'}`}>
                                                            {String.fromCharCode(65 + oIdx)}
                                                        </span>
                                                        <span className={`${isCorrect ? 'font-medium text-gray-900' : 'text-gray-600'} ${isTopWrong ? 'text-red-600' : ''}`}>
                                                            {opt}
                                                        </span>
                                                        {isCorrect && <CheckCircle className="w-3 h-3 text-green-500" />}
                                                        {isTopWrong && <AlertTriangle className="w-3 h-3 text-red-500" />}
                                                    </div>
                                                    <span className="text-xs font-medium text-gray-400">
                                                        {count} ({percentage}%)
                                                    </span>
                                                </div>
                                            </div>
                                        )
                                    })}
                                </div>
                            </div>
                        )
                    })}
                </div>
            </ScrollArea>
        </div>
    )
}
