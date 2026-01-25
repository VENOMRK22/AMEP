'use client'
import { useRealtimeSubscription } from '@/hooks/use-realtime-subscription'

import { useState, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Video, Mic, PhoneOff, Users as UsersIcon, BarChart as ChartIcon, MicOff, VideoOff } from 'lucide-react'
import { endSession, getParticipantCount, getConfusionAverage } from '@/app/actions/session-actions'

interface TeacherSessionViewProps {
    session: any
    initialCount: number
}

export default function TeacherSessionView({ session, initialCount }: TeacherSessionViewProps) {
    const [count, setCount] = useState(initialCount)
    const [confusion, setConfusion] = useState(0)
    const [isEnding, setIsEnding] = useState(false)

    const videoRef = useRef<HTMLVideoElement>(null)
    const [isMicOn, setIsMicOn] = useState(false)
    const [isVideoOn, setIsVideoOn] = useState(false)

    // Real-time Participant State
    const [participants, setParticipants] = useState<Record<string, { confusion_score: number, updated_at: string }>>({})

    // Initial Fetch
    useEffect(() => {
        const fetchInitialState = async () => {
            const count = await getParticipantCount(session.id)
            setCount(count)
        }
        fetchInitialState()
    }, [session.id])

    // Subscription
    useRealtimeSubscription<{ user_id: string, confusion_score: number, updated_at: string }>(
        'session_participants',
        `session_id=eq.${session.id}`,
        (newRecord) => {
             setParticipants(prev => {
                const next = { ...prev }
                next[newRecord.user_id] = { 
                    confusion_score: newRecord.confusion_score || 0,
                    updated_at: newRecord.updated_at 
                }
                return next
            })
            setCount(prev => prev + 1) // Heuristic increment, or rely on derived length if we had full state
        },
        (updatedRecord) => {
            setParticipants(prev => {
                const next = { ...prev }
                next[updatedRecord.user_id] = { 
                    confusion_score: updatedRecord.confusion_score || 0,
                    updated_at: updatedRecord.updated_at 
                }
                return next
            })
        },
        (deletedRecord) => {
             setParticipants(prev => {
                const next = { ...prev }
                delete next[deletedRecord.user_id]
                return next
            })
            setCount(prev => Math.max(0, prev - 1))
        }
    )

    // Derived Stats (Recalculate whenever participants change)
    useEffect(() => {
        const scores = Object.values(participants)
        if (scores.length === 0) return

        // Filter for active (recent) signals - e.g. last 60 seconds
        // For simplicity in this demo, we use all known signals since page load
        const total = scores.reduce((sum, p) => sum + (p.confusion_score || 0), 0)
        const avg = Math.round(total / scores.length)
        
        if (scores.length > 0) {
             setConfusion(avg)
             setCount(scores.length) // Use real count from tracked state
        }
    }, [participants])

    // Handle Local Camera
    const toggleVideo = async () => {
        if (isVideoOn) {
            if (videoRef.current && videoRef.current.srcObject) {
                const tracks = (videoRef.current.srcObject as MediaStream).getTracks()
                tracks.forEach(track => track.stop())
                videoRef.current.srcObject = null
            }
            setIsVideoOn(false)
        } else {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true })
                if (videoRef.current) {
                    videoRef.current.srcObject = stream
                    videoRef.current.play()
                }
                setIsVideoOn(true)
                setIsMicOn(true)
            } catch (err) {
                console.error("Failed to access camera", err)
            }
        }
    }

    const toggleMic = () => {
        if (videoRef.current && videoRef.current.srcObject) {
            const audioTrack = (videoRef.current.srcObject as MediaStream).getAudioTracks()[0]
            if (audioTrack) {
                audioTrack.enabled = !audioTrack.enabled
                setIsMicOn(audioTrack.enabled)
            }
        }
    }

    async function handleEndSession() {
        setIsEnding(true)
        try {
            await endSession(session.id)
        } catch (error) {
            console.error('Failed to end session', error)
            setIsEnding(false)
        }
    }

    return (
        <div className="h-[calc(100vh-8rem)] flex flex-col gap-4">
            <header className="flex items-center justify-between bg-white p-4 rounded-xl border border-gray-200">
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 px-3 py-1 bg-red-100 text-red-600 rounded-full text-sm font-medium animate-pulse">
                        <div className="w-2 h-2 bg-red-600 rounded-full" />
                        LIVE
                    </div>
                    <div>
                        <h1 className="font-semibold text-gray-900">Live Class</h1>
                        <p className="text-xs text-gray-500">Code: <span className="font-mono font-bold text-indigo-600 text-base">{session.session_code}</span></p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <Button
                        variant="destructive"
                        size="sm"
                        className="gap-2"
                        onClick={handleEndSession}
                        disabled={isEnding}
                    >
                        <PhoneOff className="w-4 h-4" />
                        {isEnding ? 'Ending...' : 'End Session'}
                    </Button>
                </div>
            </header>

            <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-4 min-h-0">
                {/* Main Video Grid */}
                <div className="lg:col-span-3 bg-gray-900 rounded-xl overflow-hidden relative flex flex-col">

                    {/* Teacher Self View (PIP) */}
                    <div className={`absolute top-4 right-4 w-48 aspect-video bg-black rounded-lg overflow-hidden border border-gray-700 shadow-xl z-10 transition-all ${isVideoOn ? 'opacity-100' : 'opacity-0'}`}>
                        <video ref={videoRef} className="w-full h-full object-cover" muted playsInline />
                        <div className="absolute bottom-1 left-2 text-[10px] text-white bg-black/50 px-1 rounded">You</div>
                    </div>

                    {/* Student Grid Area */}
                    <div className="flex-1 relative p-4">
                        {(!count || count === 0) ? (
                            <div className="h-full flex flex-col items-center justify-center text-center text-gray-400">
                                <div className="w-20 h-20 bg-gray-800 rounded-full flex items-center justify-center mb-4 animate-pulse">
                                    <UsersIcon className="w-10 h-10 text-gray-600" />
                                </div>
                                <h3 className="text-xl font-medium text-gray-200 mb-2">Waiting for students to join...</h3>
                                <p className="text-sm text-gray-500 max-w-sm mx-auto">
                                    Share the code <span className="font-mono text-indigo-400 font-bold">{session.session_code}</span> with your students.
                                </p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 auto-rows-fr h-full content-start">
                                {/* Mock tiles for students */}
                                {[...Array(count)].map((_, i) => (
                                    <div key={i} className="bg-gray-800 rounded-lg relative overflow-hidden aspect-video border border-gray-700">
                                        <div className="absolute inset-0 flex items-center justify-center">
                                            <div className="w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                                                S{i + 1}
                                            </div>
                                        </div>
                                        <div className="absolute bottom-2 left-2 text-white text-xs bg-black/50 px-2 py-1 rounded">
                                            Student {i + 1}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Controls Bar */}
                    <div className="p-4 bg-gray-900 border-t border-gray-800 flex justify-center gap-4">
                        <Button
                            variant={isMicOn ? "secondary" : "destructive"}
                            size="icon"
                            className="rounded-full"
                            onClick={toggleMic}
                        >
                            {isMicOn ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
                        </Button>
                        <Button
                            variant={isVideoOn ? "secondary" : "destructive"}
                            size="icon"
                            className="rounded-full"
                            onClick={toggleVideo}
                        >
                            {isVideoOn ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
                        </Button>
                    </div>
                </div>

                {/* Sidebar (Polls & Stats) */}
                <div className="bg-white rounded-xl border border-gray-200 overflow-hidden flex flex-col">
                    <Tabs defaultValue="stats" className="flex-1 flex flex-col">
                        <TabsList className="w-full flex p-0 h-12 bg-gray-50 border-b border-gray-100">
                            <TabsTrigger value="stats" className="flex-1 rounded-none border-b-2 border-transparent data-[state=active]:border-indigo-600 data-[state=active]:bg-white h-full">
                                Stats & Confusion
                            </TabsTrigger>
                            <TabsTrigger value="polls" className="flex-1 rounded-none border-b-2 border-transparent data-[state=active]:border-indigo-600 data-[state=active]:bg-white h-full">
                                Polls
                            </TabsTrigger>
                        </TabsList>

                        <TabsContent value="stats" className="flex-1 p-4 space-y-6 overflow-y-auto">
                            <div className="space-y-4">
                                <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider">Attendance</h3>
                                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                    <span className="text-gray-600">Present</span>
                                    <span className="font-bold text-gray-900">{count || 0} Students</span>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider">Confusion Index</h3>
                                <div className={`p-4 rounded-xl border text-center transition-colors ${confusion > 50 ? 'bg-red-50 border-red-100' :
                                        confusion > 20 ? 'bg-orange-50 border-orange-100' :
                                            'bg-green-50 border-green-100'
                                    }`}>
                                    <div className={`text-4xl font-bold mb-1 ${confusion > 50 ? 'text-red-600' :
                                            confusion > 20 ? 'text-orange-600' :
                                                'text-green-600'
                                        }`}>{confusion}%</div>
                                    <p className={`text-sm ${confusion > 50 ? 'text-red-800' :
                                            confusion > 20 ? 'text-orange-800' :
                                                'text-green-800'
                                        }`}>class confusion level</p>
                                </div>
                                <p className="text-xs text-gray-400 text-center">Updates every 3s via AI analysis</p>
                            </div>
                        </TabsContent>

                        <TabsContent value="polls" className="flex-1 p-4 flex flex-col items-center justify-center text-center">
                            <div className="bg-gray-50 p-4 rounded-full mb-4">
                                <ChartIcon className="w-8 h-8 text-gray-400" />
                            </div>
                            <h3 className="font-medium text-gray-900">No Active Polls</h3>
                            <p className="text-sm text-gray-500 mb-4">Create a new poll to engage students.</p>
                            <Button variant="outline" className="w-full">Create Poll</Button>
                        </TabsContent>
                    </Tabs>
                </div>
            </div>
        </div>
    )
}
