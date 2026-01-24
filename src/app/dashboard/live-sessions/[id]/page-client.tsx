'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Users, BookOpen, Clock, Activity, Video, CheckCircle } from 'lucide-react'
import { RealtimeChannel } from '@supabase/supabase-js'
import { toast } from 'sonner'
import { EndSessionButton } from './end-session-button'
import { updateSentiment, recordInteraction } from '../actions'
import { AttendanceReport } from './attendance-report'
import { TeacherPulseSpeedometer } from './teacher-pulse'
import { StudentPulseControls } from './student-controls'
import { EngagementHeatmap } from './engagement-heatmap'
import { LiveSessionPresence } from './presence-provider'
import { useActivityTracker } from '@/hooks/use-activity-tracker'
import { MagicPollModal } from '@/components/magic-poll/magic-poll-modal'
import { StudentPollOverlay, type PollQuestion } from '@/components/magic-poll/student-poll-overlay'
import { TeacherPollResults, type PollVote } from '@/components/magic-poll/teacher-poll-results'
import { LiveChat } from '@/components/live-session/live-chat'

// Wrapper Component that provides the presence context
export default function LiveSessionPageClient({
    session,
    user,
    className,
    classStandard
}: {
    session: any,
    user: any,
    className: string,
    classStandard: string
}) {
    return (
        <LiveSessionPresence sessionId={session.id} user={user}>
            {(channel) => (
                <LiveSessionContent
                    session={session}
                    user={user}
                    channel={channel}
                    className={className}
                    classStandard={classStandard}
                />
            )}
        </LiveSessionPresence>
    )
}

function LiveSessionContent({
    session,
    user,
    channel,
    className,
    classStandard
}: {
    session: any,
    user: any,
    channel: RealtimeChannel | null,
    className: string,
    classStandard: string
}) {
    const isTeacher = user.id === session.teacher_id

    // Activate Student Tracker Hook
    // Only runs if not teacher
    // Poll State
    const [isPollOpen, setIsPollOpen] = useState(false)
    const [pollQuestions, setPollQuestions] = useState<PollQuestion[]>([])
    const [pollVotes, setPollVotes] = useState<Record<number, PollVote[]>>({})
    const [pollStatus, setPollStatus] = useState<'idle' | 'active' | 'completed'>('idle')

    // console.log('DEBUG: Render', { isTeacher, pollCount: pollQuestions.length, hasVotes: Object.keys(pollVotes).length, pollStatus })

    // Activate Student Tracker Hook
    // Only runs if not teacher
    const engagementStatus = useActivityTracker({
        channel: isTeacher ? null : channel,
        userId: user.id,
        fullName: user.user_metadata?.full_name || 'Student',
        sessionId: session.id
    })

    // Listen for Magic Poll Broadcasts & Verify Functionality
    useEffect(() => {
        if (!channel) return

        const subscription = channel.on('broadcast', { event: 'POLL_START' }, (event) => {
            console.log('Poll Broadcast Received:', event)

            if (event.payload?.questions) {
                setPollQuestions(event.payload.questions)
                setPollVotes({}) // Reset votes
                setPollStatus('active')

                if (!isTeacher) {
                    setIsPollOpen(true)
                    toast.info("✨ Magic Poll Started!", {
                        description: "Get ready to answer!",
                        duration: 3000,
                    })
                } else {
                    toast.success("Poll Launched Successfully", {
                        description: "Students are receiving the questions now."
                    })
                }
            }
        })
            .on('broadcast', { event: 'POLL_VOTE' }, (event) => {
                if (isTeacher && event.payload) {
                    const vote = event.payload as PollVote
                    setPollVotes(prev => ({
                        ...prev,
                        [vote.question_id]: [...(prev[vote.question_id] || []), vote]
                    }))
                }
            })
            // Optional: Listen for POLL_STOP if we implement it for students later
            .subscribe()

        // Cleanup: We rely on PresenceProvider to destroy the channel
        return () => { }
    }, [channel, isTeacher])

    const handleStopPoll = async () => {
        setPollStatus('completed')
        // Optional: Broadcast stop
        /* 
        await channel?.send({
            type: 'broadcast',
            event: 'POLL_STOP',
            payload: {} 
        }) 
        */
        toast.info("Poll Stopped", { description: "You are viewing final results." })
    }

    const handleClosePollResults = () => {
        setPollQuestions([])
        setPollVotes({})
        setPollStatus('idle')
    }

    // Check if session is ended
    if (session.status === 'ended') {
        return (
            <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6">
                <div className="max-w-4xl w-full space-y-8">
                    {/* Summary Card */}
                    <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden text-center">
                        <div className="bg-indigo-600 p-6">
                            <h1 className="text-3xl font-bold text-white mb-2">Class Ended</h1>
                            <p className="text-indigo-100">The live session has finished.</p>
                        </div>
                        <div className="p-6">
                            <div className="flex justify-center gap-8 mb-6">
                                <div>
                                    <span className="block text-gray-500 text-xs uppercase tracking-wider">Subject</span>
                                    <span className="font-semibold text-gray-900 text-lg">{session.subject}</span>
                                </div>
                                <div>
                                    <span className="block text-gray-500 text-xs uppercase tracking-wider">Duration</span>
                                    <span className="font-semibold text-gray-900 text-lg">
                                        {session.created_at ? Math.round((Date.now() - new Date(session.created_at).getTime()) / 1000 / 60) : 0} mins
                                    </span>
                                </div>
                            </div>

                            {!isTeacher && (
                                <div className="max-w-md mx-auto bg-indigo-50 rounded-xl p-4 mb-4">
                                    <p className="text-indigo-900 font-medium text-sm">Attendance Marked</p>
                                    <a href="/dashboard/attendance" className="text-indigo-600 hover:text-indigo-700 text-xs underline mt-1 block">Check your status</a>
                                </div>
                            )}

                            <a href="/dashboard/live-sessions" className="text-gray-400 hover:text-gray-600 text-sm">Return to Dashboard</a>
                        </div>
                    </div>

                    {/* Teacher Report */}
                    {isTeacher && (
                        <AttendanceReport sessionId={session.id} />
                    )}
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            {/* Top Navigation Bar */}
            <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between sticky top-0 z-50 shadow-sm">
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 bg-red-50 text-red-600 px-3 py-1 rounded-full border border-red-100">
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                        </span>
                        <span className="text-xs font-bold tracking-wide uppercase">Live Class</span>
                    </div>
                    <div className="h-6 w-px bg-gray-200" />
                    <div>
                        <h1 className="text-lg font-bold text-gray-900 leading-none">{session.subject}</h1>
                        <p className="text-xs text-gray-500 mt-1">{className} • {classStandard}</p>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 text-sm text-gray-600 bg-gray-100 px-3 py-1.5 rounded-lg">
                        <Users className="w-4 h-4" />
                        <span>Online</span>
                    </div>
                    {isTeacher && (
                        <div className="flex items-center gap-2">
                            <EndSessionButton sessionId={session.id} />
                        </div>
                    )}
                </div>
            </header>

            {/* Main Workspace */}
            <main className="flex-1 p-6 max-w-7xl mx-auto w-full grid grid-cols-1 md:grid-cols-12 gap-6">

                {/* Left Column (Main Stage) - Span 8 */}
                <div className="md:col-span-8 flex flex-col gap-6">
                    {/* Teacher Command Center (Only visible to Teacher) */}
                    {isTeacher && (
                        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-8">
                            {/* 1. Quick Actions Toolbar */}
                            <div className="flex items-center gap-4 pb-6 border-b border-gray-100">
                                <MagicPollModal
                                    channel={channel}
                                    onPollLaunch={(questions) => {
                                        setPollQuestions(questions)
                                        setPollVotes({}) // Reset votes for new poll
                                        setPollStatus('active')
                                        toast.success("Poll Launched Successfully", {
                                            description: "Students are receiving the questions now."
                                        })
                                    }}
                                />
                                {/* Placeholder for Random Picker and Silence Class */}
                            </div>

                            {/* 2. Class Pulse */}
                            <div>
                                <div className="flex items-center justify-between mb-6">
                                    <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                                        <Activity className="w-5 h-5 text-indigo-600" />
                                        Class Pulse
                                    </h2>
                                    <span className="text-xs text-gray-500 bg-gray-50 px-2 py-1 rounded-md">Real-time Feedback</span>
                                </div>
                                <TeacherPulseSpeedometer sessionId={session.id} channel={channel} />
                            </div>

                            {/* 2. Engagement Heatmap */}
                            <div className="pt-8 border-t border-gray-100">
                                <EngagementHeatmap channel={channel} />
                            </div>
                        </div>
                    )}

                    {/* Main Stage Area */}
                    {isTeacher && pollQuestions.length > 0 ? (
                        <TeacherPollResults
                            questions={pollQuestions}
                            votes={pollVotes}
                            totalStudents={10} // Ideally fetch this from presence tracking
                            isActive={pollStatus === 'active'}
                            onStop={handleStopPoll}
                            onClose={handleClosePollResults}
                        />
                    ) : (
                        // If teacher idle -> Collapsed (null)
                        // If student -> Show placeholder or summary
                        !isTeacher ? (
                            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm flex-1 min-h-[400px] flex flex-col items-center justify-center p-8 text-center relative overflow-hidden group">
                                <div className="absolute inset-0 bg-grid-indigo-50/50 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))]" />

                                <div className="relative z-10">
                                    <div className="w-20 h-20 bg-indigo-50 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-500">
                                        <BookOpen className="w-10 h-10 text-indigo-600" />
                                    </div>

                                    {pollQuestions.length > 0 ? (
                                        // Student Post-Poll Summary View
                                        <div className="space-y-4 animate-in fade-in zoom-in duration-500">
                                            <div className="inline-flex items-center gap-2 text-green-600 bg-green-50 px-4 py-2 rounded-full border border-green-200 mb-2">
                                                <CheckCircle className="w-4 h-4" />
                                                <span className="font-medium">Quiz Completed</span>
                                            </div>
                                            <h3 className="text-2xl font-bold text-gray-900">Great Effort!</h3>
                                            <p className="text-gray-500 max-w-sm mx-auto">
                                                You've submitted your answers. Keep your eyes on the board for the results!
                                            </p>
                                        </div>
                                    ) : (
                                        // Standard Student Placeholder
                                        <>
                                            <h3 className="text-xl font-bold text-gray-900 mb-2">
                                                Pay Attention
                                            </h3>
                                            <p className="text-gray-500 max-w-sm mx-auto mb-6">
                                                Keep this tab open. Your teacher will launch activities here shortly.
                                            </p>

                                            <div className="flex flex-col items-center">
                                                <div className="inline-flex items-center gap-2 text-sm text-gray-400 bg-gray-50 px-4 py-2 rounded-full border border-gray-200 mb-2">
                                                    <Clock className="w-4 h-4" />
                                                    Waiting for activity...
                                                </div>

                                                <StudentPulseControls sessionId={session.id} embedded={true} />
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>
                        ) : null
                    )}
                </div>

                {/* Right Column (Sidebar) - Span 4 */}
                <div className="md:col-span-4 flex flex-col gap-6">
                    {/* Session Info Card */}
                    <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
                        <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4">Session Details</h3>
                        <div className="space-y-4">
                            <div className="flex justify-between items-center py-2 border-b border-gray-50">
                                <span className="text-sm text-gray-500">Join Code</span>
                                <span className="font-mono font-bold text-indigo-600 text-lg">{session.session_code}</span>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-gray-50">
                                <span className="text-sm text-gray-500">Started At</span>
                                <span className="text-sm font-medium text-gray-900">
                                    {new Date(session.created_at || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Live Chat */}
                    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden flex flex-col h-[600px]">
                        <LiveChat
                            sessionId={session.id}
                            channel={channel}
                            userId={user.id}
                            isTeacher={isTeacher}
                        />
                    </div>
                </div>
            </main>

            {/* Student Floating Controls - REMOVED (Moved to Main Stage) */}

            {/* Student Poll Block Overlay */}
            {
                !isTeacher && (
                    <StudentPollOverlay
                        isOpen={isPollOpen}
                        questions={pollQuestions}
                        channel={channel}
                        onVote={() => recordInteraction(session.id)}
                        onComplete={() => {
                            setIsPollOpen(false)
                            toast.success("Quiz Completed! Great job.")
                        }}
                        studentName={user.user_metadata?.full_name || 'Student'}
                    />
                )
            }
        </div >
    )
}
