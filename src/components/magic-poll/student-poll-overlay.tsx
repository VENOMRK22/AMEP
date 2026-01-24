'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Check, Timer, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { RealtimeChannel } from '@supabase/supabase-js'

export type PollQuestion = {
    id: number
    text: string
    options: string[]
    correct_index: number
}

interface StudentPollOverlayProps {
    isOpen: boolean
    questions: PollQuestion[]
    channel: RealtimeChannel | null
    onComplete: () => void
    studentName: string
    onVote?: () => void
}

export function StudentPollOverlay({ isOpen, questions, channel, onComplete, studentName, onVote }: StudentPollOverlayProps) {
    const [currentIndex, setCurrentIndex] = useState(0)
    const [selectedOption, setSelectedOption] = useState<number | null>(null)
    const [isSubmitted, setIsSubmitted] = useState(false)
    const [timeLeft, setTimeLeft] = useState(30) // 30 seconds per question
    const [showSplasher, setShowSplasher] = useState(false)

    // Reset state when new poll opens
    useEffect(() => {
        if (isOpen) {
            setCurrentIndex(0)
            setSelectedOption(null)
            setIsSubmitted(false)
            setTimeLeft(30)
            setShowSplasher(true)
            // Hide intro splasher after 2 seconds
            setTimeout(() => setShowSplasher(false), 2000)
        }
    }, [isOpen])

    // Timer logic
    useEffect(() => {
        if (!isOpen || isSubmitted || showSplasher) return

        const timer = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    clearInterval(timer)
                    handleTimeout() // Auto submit or move next
                    return 0
                }
                return prev - 1
            })
        }, 1000)

        return () => clearInterval(timer)
    }, [isOpen, isSubmitted, showSplasher, currentIndex])

    const handleTimeout = () => {
        if (selectedOption !== null) {
            submitVote()
        } else {
            // Auto-move next without skipping if possible, or just force random/empty? 
            // Constraint says "cannot skip it at all". 
            // We'll just stay there? Or force a timeout logic. 
            // For now, let's keep it simple: Timer hits 0, if checked submit, else... shake?
            // Implementing "Must answer" means timer shouldn't skip, maybe timer is just for pressure.
            // Let's not auto-skip on timeout if they haven't voted. keeping them locked.
        }
    }

    const currentQuestion = questions[currentIndex]

    const submitVote = async () => {
        if (selectedOption === null || !channel) return

        setIsSubmitted(true)

        // Trigger onVote if provided (Server Action)
        if (onVote) onVote()

        // Broadcast Vote
        try {
            await channel.send({
                type: 'broadcast',
                event: 'POLL_VOTE',
                payload: {
                    user: studentName,
                    question_id: currentQuestion.id,
                    option_index: selectedOption,
                    is_correct: selectedOption === currentQuestion.correct_index
                }
            })
        } catch (err) {
            console.error('Failed to send vote', err)
        }

        // Wait a bit then move next
        setTimeout(() => {
            if (currentIndex < questions.length - 1) {
                setCurrentIndex(prev => prev + 1)
                setSelectedOption(null)
                setIsSubmitted(false)
                setTimeLeft(30)
            } else {
                onComplete()
            }
        }, 1500)
    }

    if (!isOpen) return null

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-[100] bg-indigo-900/95 backdrop-blur-sm flex items-center justify-center p-4"
                >
                    {/* Intro Splash */}
                    {showSplasher ? (
                        <motion.div
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="text-center text-white"
                        >
                            <div className="w-20 h-20 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-6 backdrop-blur-md animate-pulse">
                                <AlertCircle className="w-10 h-10 text-yellow-400" />
                            </div>
                            <h1 className="text-4xl font-bold mb-2">Pop Quiz!</h1>
                            <p className="text-indigo-200 text-lg">Get ready to answer...</p>
                        </motion.div>
                    ) : (
                        <div className="w-full max-w-2xl">
                            {/* Header / Progress */}
                            <div className="flex items-center justify-between text-white/80 mb-6">
                                <span className="font-mono text-sm">Question {currentIndex + 1} of {questions.length}</span>
                                <div className="flex items-center gap-2 font-mono text-xl font-bold text-yellow-400">
                                    <Timer className="w-5 h-5" />
                                    00:{timeLeft.toString().padStart(2, '0')}
                                </div>
                            </div>

                            <Progress value={(timeLeft / 30) * 100} className="h-2 bg-white/10 mb-12 [&>div]:bg-yellow-400" />

                            {/* Question Card */}
                            <motion.div
                                key={currentQuestion.id}
                                initial={{ x: 50, opacity: 0 }}
                                animate={{ x: 0, opacity: 1 }}
                                className="bg-white rounded-3xl p-8 shadow-2xl"
                            >
                                <h2 className="text-2xl font-bold text-gray-900 mb-8 leading-snug">
                                    {currentQuestion.text}
                                </h2>

                                <div className="grid gap-4">
                                    {currentQuestion.options.map((option, idx) => (
                                        <button
                                            key={idx}
                                            onClick={() => !isSubmitted && setSelectedOption(idx)}
                                            disabled={isSubmitted}
                                            className={`
                                                w-full text-left p-6 rounded-2xl text-lg font-medium transition-all border-2
                                                ${selectedOption === idx
                                                    ? 'border-indigo-600 bg-indigo-50 text-indigo-900 shadow-inner scale-[0.99]'
                                                    : 'border-gray-100 bg-white text-gray-600 hover:border-indigo-200 hover:bg-gray-50'
                                                }
                                                ${isSubmitted && idx === currentQuestion.correct_index ? 'bg-green-100 border-green-500 text-green-800' : ''}
                                                ${isSubmitted && selectedOption === idx && idx !== currentQuestion.correct_index ? 'bg-red-100 border-red-500 text-red-800' : ''}
                                            `}
                                        >
                                            <div className="flex items-center justify-between">
                                                <span>{option}</span>
                                                {selectedOption === idx && (
                                                    <div className="w-6 h-6 bg-indigo-600 rounded-full flex items-center justify-center">
                                                        <Check className="w-4 h-4 text-white" />
                                                    </div>
                                                )}
                                            </div>
                                        </button>
                                    ))}
                                </div>

                                <div className="mt-8 flex justify-end">
                                    <Button
                                        size="lg"
                                        onClick={submitVote}
                                        disabled={selectedOption === null || isSubmitted}
                                        className="rounded-full px-8 py-6 text-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50"
                                    >
                                        {isSubmitted ? 'Sending...' : 'Sync Answer'}
                                    </Button>
                                </div>
                            </motion.div>
                        </div>
                    )}
                </motion.div>
            )}
        </AnimatePresence>
    )
}
