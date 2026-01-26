"use client"

import { useState, useTransition } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import {
    CheckCircle, XCircle, ArrowRight, Brain, BookOpen,
    RefreshCw, Wrench, Trophy, Star, Flame, Loader2
} from "lucide-react"
import { cn } from "@/lib/utils"
import { submitHomeworkAnswer } from "@/app/actions/homework-actions"
import Link from "next/link"
import confetti from "canvas-confetti"

interface Question {
    id: string
    question_order: number
    content: string
    options: string[]
    correct_answer: string
    explanation: string
    bucket_type: 'current' | 'review' | 'remedial'
    student_answer: string | null
    is_correct: boolean | null
}

interface HomeworkSessionProps {
    homework: any
    questions: Question[]
}

const bucketConfig = {
    current: { icon: BookOpen, label: 'Current Topic', color: 'text-blue-600 bg-blue-50' },
    review: { icon: RefreshCw, label: 'Review', color: 'text-purple-600 bg-purple-50' },
    remedial: { icon: Wrench, label: 'Foundation', color: 'text-orange-600 bg-orange-50' }
}

export function HomeworkSession({ homework, questions }: HomeworkSessionProps) {
    // Find first unanswered question
    const firstUnanswered = questions.findIndex(q => !q.student_answer)
    const [currentIndex, setCurrentIndex] = useState(firstUnanswered === -1 ? questions.length : firstUnanswered)
    const [selectedOption, setSelectedOption] = useState<string | null>(null)
    const [showFeedback, setShowFeedback] = useState(false)
    const [lastResult, setLastResult] = useState<{ isCorrect: boolean, explanation: string } | null>(null)
    const [isPending, startTransition] = useTransition()
    const [startTime] = useState(Date.now())

    // Stats
    const [answeredCount, setAnsweredCount] = useState(homework.answered_count)
    const [correctCount, setCorrectCount] = useState(homework.correct_count)

    const currentQuestion = questions[currentIndex]
    const isComplete = currentIndex >= questions.length || answeredCount >= 10
    const progress = (answeredCount / 10) * 100

    const handleSelectOption = (option: string) => {
        if (showFeedback || isPending) return
        setSelectedOption(option)
    }

    const handleSubmit = () => {
        if (!selectedOption || !currentQuestion || isPending) return

        const timeTaken = Math.round((Date.now() - startTime) / 1000)

        startTransition(async () => {
            const result = await submitHomeworkAnswer(currentQuestion.id, selectedOption, timeTaken)

            if (result.status === 'OK' && result.progress) {
                setLastResult({ isCorrect: result.isCorrect ?? false, explanation: result.explanation })
                setShowFeedback(true)
                setAnsweredCount(result.progress.answered)
                setCorrectCount(result.progress.correct)

                if (result.isCorrect) {
                    // Small celebration for correct answer
                    confetti({ particleCount: 30, spread: 60, origin: { y: 0.7 } })
                }

                if (result.progress.isComplete) {
                    // Big celebration for completion
                    setTimeout(() => {
                        confetti({ particleCount: 100, spread: 100, origin: { y: 0.5 } })
                    }, 500)
                }
            }
        })
    }

    const handleNext = () => {
        setShowFeedback(false)
        setSelectedOption(null)
        setLastResult(null)
        setCurrentIndex(prev => prev + 1)
    }

    // Completion Screen
    if (isComplete) {
        const score = Math.round((correctCount / 10) * 100)
        const xpEarned = 10 + (correctCount * 5) + (score >= 80 ? 20 : 0)

        return (
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-12"
            >
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center mx-auto mb-6 shadow-lg">
                    <Trophy className="w-12 h-12 text-white" />
                </div>
                <h1 className="text-3xl font-bold text-gray-800 mb-2">Practice Complete!</h1>
                <p className="text-gray-500 mb-8">Great job finishing your smart homework</p>

                {/* Score Card */}
                <Card className="max-w-sm mx-auto mb-6 border-amber-200">
                    <CardContent className="p-6 space-y-4">
                        <div className="text-center">
                            <p className="text-5xl font-bold text-amber-600">{score}%</p>
                            <p className="text-gray-500">{correctCount}/10 Correct</p>
                        </div>
                        <div className="flex justify-center gap-4">
                            <div className="text-center">
                                <div className="flex items-center gap-1 justify-center text-amber-500">
                                    <Star className="w-5 h-5 fill-amber-400" />
                                    <span className="text-xl font-bold">+{xpEarned}</span>
                                </div>
                                <p className="text-xs text-gray-400">XP Earned</p>
                            </div>
                            <div className="text-center">
                                <div className="flex items-center gap-1 justify-center text-orange-500">
                                    <Flame className="w-5 h-5" />
                                    <span className="text-xl font-bold">+1</span>
                                </div>
                                <p className="text-xs text-gray-400">Day Streak</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Breakdown */}
                <div className="flex justify-center gap-8 mb-8 text-sm">
                    <div className="text-center">
                        <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center mx-auto mb-1">
                            <BookOpen className="w-6 h-6 text-blue-600" />
                        </div>
                        <p className="text-gray-600">6 Current</p>
                    </div>
                    <div className="text-center">
                        <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center mx-auto mb-1">
                            <RefreshCw className="w-6 h-6 text-purple-600" />
                        </div>
                        <p className="text-gray-600">3 Review</p>
                    </div>
                    <div className="text-center">
                        <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center mx-auto mb-1">
                            <Wrench className="w-6 h-6 text-orange-600" />
                        </div>
                        <p className="text-gray-600">1 Foundation</p>
                    </div>
                </div>

                <Link href="/dashboard/assignments">
                    <Button size="lg" className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600">
                        Back to Assignments
                    </Button>
                </Link>
            </motion.div>
        )
    }

    const bucket = bucketConfig[currentQuestion.bucket_type]
    const BucketIcon = bucket.icon

    return (
        <div className="space-y-6">
            {/* Progress Bar */}
            <div className="space-y-2">
                <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Question {currentIndex + 1} of 10</span>
                    <span className="font-medium text-gray-700">{correctCount} correct</span>
                </div>
                <Progress value={progress} className="h-2 [&>div]:bg-gradient-to-r [&>div]:from-orange-500 [&>div]:to-amber-500" />
            </div>

            {/* Question Card */}
            <AnimatePresence mode="wait">
                <motion.div
                    key={currentQuestion.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                >
                    <Card className="border-2 border-gray-100 shadow-sm">
                        <CardHeader className="bg-gray-50/50 pb-4">
                            <div className="flex items-center justify-between mb-3">
                                <Badge className={cn("gap-1", bucket.color)}>
                                    <BucketIcon className="w-3 h-3" />
                                    {bucket.label}
                                </Badge>
                                <span className="text-xs text-gray-400">Q{currentQuestion.question_order}</span>
                            </div>
                            <CardTitle className="text-xl font-semibold text-gray-800 leading-relaxed">
                                {currentQuestion.content}
                            </CardTitle>
                        </CardHeader>

                        <CardContent className="p-6 grid gap-3">
                            {currentQuestion.options.map((option, idx) => {
                                const isSelected = selectedOption === option
                                const isCorrectAnswer = currentQuestion.correct_answer === option

                                let variantClass = "border-gray-200 hover:border-gray-300 hover:bg-gray-50"

                                if (showFeedback) {
                                    if (isSelected && lastResult?.isCorrect) {
                                        variantClass = "border-green-500 bg-green-50 text-green-700 ring-2 ring-green-500"
                                    } else if (isSelected && !lastResult?.isCorrect) {
                                        variantClass = "border-red-500 bg-red-50 text-red-700 ring-2 ring-red-500"
                                    } else if (isCorrectAnswer && !lastResult?.isCorrect) {
                                        variantClass = "border-green-500 bg-green-50 text-green-700 border-dashed"
                                    } else {
                                        variantClass = "opacity-50"
                                    }
                                } else if (isSelected) {
                                    variantClass = "border-orange-500 bg-orange-50 ring-2 ring-orange-500"
                                }

                                return (
                                    <button
                                        key={idx}
                                        onClick={() => handleSelectOption(option)}
                                        disabled={showFeedback || isPending}
                                        className={cn(
                                            "w-full text-left p-4 rounded-xl border-2 transition-all duration-200 font-medium",
                                            variantClass
                                        )}
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className={cn(
                                                "w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border",
                                                isSelected ? "bg-white/50 border-transparent" : "bg-gray-50 text-gray-500"
                                            )}>
                                                {String.fromCharCode(65 + idx)}
                                            </div>
                                            <span className="flex-1">{option}</span>

                                            {showFeedback && isSelected && (
                                                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}>
                                                    {lastResult?.isCorrect
                                                        ? <CheckCircle className="w-6 h-6 text-green-600" />
                                                        : <XCircle className="w-6 h-6 text-red-600" />
                                                    }
                                                </motion.div>
                                            )}
                                        </div>
                                    </button>
                                )
                            })}
                        </CardContent>

                        {/* Feedback Section */}
                        <AnimatePresence>
                            {showFeedback && (
                                <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: "auto", opacity: 1 }}
                                    className="border-t bg-slate-50"
                                >
                                    <div className="p-6 space-y-4">
                                        <div className="flex gap-3">
                                            <div className={cn("mt-1", lastResult?.isCorrect ? "text-green-600" : "text-orange-600")}>
                                                <Brain className="w-6 h-6" />
                                            </div>
                                            <div>
                                                <h4 className={cn("font-semibold", lastResult?.isCorrect ? "text-green-800" : "text-orange-800")}>
                                                    {lastResult?.isCorrect ? "Correct! 🎉" : "Not quite right"}
                                                </h4>
                                                <p className="text-gray-700 text-sm mt-1">
                                                    {lastResult?.explanation}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex justify-end">
                                            <Button onClick={handleNext} className="gap-2 bg-orange-600 hover:bg-orange-700">
                                                {currentIndex < 9 ? 'Next Question' : 'See Results'}
                                                <ArrowRight className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Submit Button (when not showing feedback) */}
                        {!showFeedback && (
                            <div className="p-6 pt-0">
                                <Button
                                    onClick={handleSubmit}
                                    disabled={!selectedOption || isPending}
                                    className="w-full bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 gap-2"
                                    size="lg"
                                >
                                    {isPending ? (
                                        <>
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                            Checking...
                                        </>
                                    ) : (
                                        <>
                                            <CheckCircle className="w-4 h-4" />
                                            Submit Answer
                                        </>
                                    )}
                                </Button>
                            </div>
                        )}
                    </Card>
                </motion.div>
            </AnimatePresence>
        </div>
    )
}
