"use client"

import { useState, useTransition, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Brain, CheckCircle, XCircle, ArrowRight, AlertCircle, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { getNextQuestion, submitAnswer } from "@/app/actions/adaptive-learning-actions"

// Types (Mirroring DB Schema)
type Question = {
    id: string
    content: string
    options: string[]
    correct_answer: string
    explanation: string
    difficulty_level?: number
}

interface PracticeSessionProps {
    studentId: string
    lessonId: number
    initialQuestion: Question | null
    initialMastery: number
}

export function PracticeSession({ studentId, lessonId, initialQuestion, initialMastery }: PracticeSessionProps) {
    // State Machine: 'QUESTION' | 'FEEDBACK' | 'FETCHING' | 'REMEDIATION'
    const [gameState, setGameState] = useState<'QUESTION' | 'FEEDBACK' | 'FETCHING'>(initialQuestion ? 'QUESTION' : 'FETCHING')
    const [isCheating, setIsCheating] = useState(false)

    const [currentQuestion, setCurrentQuestion] = useState<Question | null>(initialQuestion)
    const [selectedOption, setSelectedOption] = useState<string | null>(null)
    const [isCorrect, setIsCorrect] = useState<boolean | null>(null)
    const [masteryProgress, setMasteryProgress] = useState(initialMastery)
    const [decayFactor, setDecayFactor] = useState<number>(1.0)
    const [ghostHunterStatus, setGhostHunterStatus] = useState<any | null>(null)
    const [isPending, startTransition] = useTransition()

    // Track previous questions to avoid repetition (keep last 10)
    const [questionHistory, setQuestionHistory] = useState<string[]>(
        initialQuestion ? [initialQuestion.content] : []
    )

    // Anti-Cheat: Tab Switching Detection
    useEffect(() => {
        const handleVisibilityChange = () => {
            if (document.hidden) {
                setIsCheating(true)
            }
        }

        document.addEventListener("visibilitychange", handleVisibilityChange)
        return () => {
            document.removeEventListener("visibilitychange", handleVisibilityChange)
        }
    }, [])

    // prevent copy/paste context handlers
    const preventCopy = (e: React.SyntheticEvent) => {
        e.preventDefault()
    }

    // Auto-fetch if no initial question provided
    useEffect(() => {
        if (!initialQuestion) {
            handleNext()
        }
    }, [])

    // 1. Handle Answer Selection (Optimistic UI)
    const handleSelectOption = async (option: string) => {
        if (gameState !== 'QUESTION') return
        setSelectedOption(option)

        const correct = option === currentQuestion?.correct_answer
        setIsCorrect(correct)
        setGameState('FEEDBACK')

        // Optimistic Mastery Update (Visual Only)
        if (correct) {
            setMasteryProgress(prev => Math.min(prev + 5, 100))
        } else {
            setMasteryProgress(prev => Math.max(prev - 2, 0))
        }

        // Trigger Server Action with all required data
        if (currentQuestion) {
            console.log("Submitting answer for:", currentQuestion.id)
            const response = await submitAnswer(
                studentId,
                currentQuestion.id,
                option,
                currentQuestion.correct_answer,
                lessonId,
                currentQuestion.difficulty_level || 0.5
            )
            console.log("Submit Response:", response)
            if (response.status === 'OK') {
                setMasteryProgress(response.newScore)
                if (response.decayFactor !== undefined) setDecayFactor(response.decayFactor)
                if (response.ghostHunterStatus) setGhostHunterStatus(response.ghostHunterStatus)
            }
        }
    }

    // 2. Fetch Next Question
    const handleNext = () => {
        setGameState('FETCHING')
        startTransition(async () => {
            // Real fetch with correct arguments
            // Pass question history to avoid repetition
            const result = await getNextQuestion(studentId, lessonId, questionHistory)

            if (result.status === 'OK' && result.question) {
                // Short artificial delay for smooth transition if instantaneous
                setTimeout(() => {
                    setCurrentQuestion(result.question)
                    if (result.masteryScore !== undefined) setMasteryProgress(result.masteryScore)
                    setGameState('QUESTION')
                    setSelectedOption(null)
                    setIsCorrect(null)
                    // Add to history (keep last 10 to avoid memory bloat)
                    if (result.question?.content) {
                        setQuestionHistory(prev => [...prev.slice(-9), result.question!.content])
                    }
                }, 500)
            } else {
                // Retry or show error
                console.error("Fetch Error:", result.message)
            }
        })
    }

    if (!currentQuestion && gameState !== 'FETCHING') {
        return <div className="p-8 text-center text-gray-500">No questions available.</div>
    }

    if (isCheating) {
        return (
            <div className="fixed inset-0 z-50 bg-white/95 backdrop-blur-sm flex flex-col items-center justify-center p-4 text-center">
                <div className="bg-white p-8 rounded-2xl shadow-xl border-2 border-red-100 max-w-md w-full space-y-6 animate-in zoom-in duration-300">
                    <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
                        <AlertCircle className="w-8 h-8 text-red-600" />
                    </div>
                    <div className="space-y-2">
                        <h2 className="text-2xl font-bold text-gray-900">Session Paused</h2>
                        <p className="text-gray-600">
                            We detected that you switched tabs or minimized the window.
                            To maintain academic integrity, your current question has been discarded.
                        </p>
                    </div>
                    <Button
                        onClick={() => window.location.reload()}
                        className="w-full bg-red-600 hover:bg-red-700 text-white"
                        size="lg"
                    >
                        Resumse Session (New Question)
                    </Button>
                </div>
            </div>
        )
    }

    return (
        <div
            className="max-w-3xl mx-auto p-4 space-y-6 select-none"
            onContextMenu={preventCopy}
            onCopy={preventCopy}
            onCut={preventCopy}
            onPaste={preventCopy}
        >

            {/* Header: Mastery Gauge */}
            <div className="space-y-2">
                <div className="flex justify-between text-sm font-medium text-gray-600">
                    <span>Topic Mastery</span>
                    <span>{masteryProgress ? Math.round(masteryProgress) : 0}%</span>
                </div>
                <Progress value={masteryProgress} className={cn("h-2 bg-gray-100",
                    masteryProgress > 70 ? "[&>div]:bg-green-500" :
                        masteryProgress > 30 ? "[&>div]:bg-yellow-500" : "[&>div]:bg-orange-500"
                )} />
            </div>

            <AnimatePresence mode="wait">
                {gameState === 'FETCHING' ? (
                    <motion.div
                        key="loader"
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="h-96 flex flex-col items-center justify-center text-gray-400 gap-4"
                    >
                        <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
                        <p>Consulting the AI Engine...</p>
                    </motion.div>
                ) : (
                    <motion.div
                        key={currentQuestion?.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.3 }}
                    >
                        <Card className="border-2 border-gray-100 shadow-sm overflow-hidden">
                            <CardHeader className="bg-gray-50/50 pb-6">
                                <CardTitle className="flex justify-between items-start gap-4">
                                    <span className="text-xl font-semibold leading-relaxed text-gray-800">
                                        {currentQuestion?.content}
                                    </span>
                                    {currentQuestion?.difficulty_level && (
                                        <Badge variant="outline" className="shrink-0 text-xs font-normal text-gray-500">
                                            Lvl {currentQuestion.difficulty_level}
                                        </Badge>
                                    )}
                                </CardTitle>
                            </CardHeader>

                            <CardContent className="p-6 grid gap-4">
                                {currentQuestion?.options.map((option, idx) => {
                                    const isSelected = selectedOption === option
                                    const isTheCorrectAnswer = currentQuestion.correct_answer === option

                                    // Visual State Logic
                                    let variantClass = "hover:bg-gray-50 border-gray-200" // Default

                                    if (gameState === 'FEEDBACK') {
                                        if (isSelected && isCorrect) variantClass = "bg-green-50 border-green-500 text-green-700 ring-1 ring-green-500"
                                        else if (isSelected && !isCorrect) variantClass = "bg-red-50 border-red-500 text-red-700 ring-1 ring-red-500"
                                        else if (isTheCorrectAnswer && !isCorrect) variantClass = "bg-green-50 border-green-500 border-dashed text-green-700 opacity-70"
                                        else variantClass = "opacity-50" // Dim others
                                    }

                                    return (
                                        <button
                                            key={idx}
                                            onClick={() => handleSelectOption(option)}
                                            disabled={gameState !== 'QUESTION'}
                                            className={cn(
                                                "w-full text-left p-4 rounded-xl border-2 transition-all duration-200 font-medium relative",
                                                variantClass
                                            )}
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className={cn(
                                                    "w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border",
                                                    isSelected || (gameState === 'FEEDBACK' && isTheCorrectAnswer) ? "border-transparent bg-white/50" : "bg-gray-50 text-gray-500"
                                                )}>
                                                    {String.fromCharCode(65 + idx)}
                                                </div>
                                                <span className="flex-1">{option}</span>

                                                {/* Status Icon */}
                                                {gameState === 'FEEDBACK' && isSelected && (
                                                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}>
                                                        {isCorrect ? (
                                                            <CheckCircle className="w-6 h-6 text-green-600" />
                                                        ) : (
                                                            <XCircle className="w-6 h-6 text-red-600" />
                                                        )}
                                                    </motion.div>
                                                )}
                                            </div>
                                        </button>
                                    )
                                })}
                            </CardContent>

                            {/* Feedback Section (Micro-Explanation) */}
                            <AnimatePresence>
                                {gameState === 'FEEDBACK' && (
                                    <motion.div
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: "auto", opacity: 1 }}
                                        className="border-t bg-slate-50"
                                    >
                                        <div className="p-6 space-y-4">
                                            <div className="flex gap-3">
                                                <div className={cn("mt-1", isCorrect ? "text-green-600" : "text-indigo-600")}>
                                                    {isCorrect ? <Brain className="w-6 h-6" /> : <AlertCircle className="w-6 h-6" />}
                                                </div>
                                                <div className="space-y-1">
                                                    <h4 className={cn("font-semibold", isCorrect ? "text-green-800" : "text-indigo-900")}>
                                                        {isCorrect ? "Well done!" : "Not quite right..."}
                                                    </h4>
                                                    <p className="text-gray-700 leading-relaxed text-sm">
                                                        {currentQuestion?.explanation}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex justify-end">
                                                <Button onClick={handleNext} className="gap-2 bg-indigo-600 hover:bg-indigo-700">
                                                    Next Question <ArrowRight className="w-4 h-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </Card>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}
