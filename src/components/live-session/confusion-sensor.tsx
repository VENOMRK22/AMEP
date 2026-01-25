'use client'

import { useEffect, useRef, useState } from 'react'
import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision'
import { RealtimeChannel } from '@supabase/supabase-js'
import { Clock, Eye, AlertCircle, CheckCircle2 } from 'lucide-react'

export function ConfusionSensor({
    channel,
    userId,
    isTeacher,
    className,
    sessionId
}: {
    channel: RealtimeChannel | null
    userId: string
    isTeacher: boolean
    className?: string
    sessionId: string
}) {
    const videoRef = useRef<HTMLVideoElement>(null)
    const [isCalibrating, setIsCalibrating] = useState(true)
    const [status, setStatus] = useState<'present' | 'absent' | 'calibrating'>('calibrating')

    // Ref usage allows the loop to read fresh values without restarting the effect
    const baselineRef = useRef<{
        brow: number, squint: number, frown: number, press: number,
        worry: number, tension: number
    } | null>(null)

    const [debugScore, setDebugScore] = useState(0)

    // Up Time State
    const [upTimeSeconds, setUpTimeSeconds] = useState(0)

    // Load State from Session Storage on Mount
    useEffect(() => {
        if (typeof window !== 'undefined') {
            const savedTime = sessionStorage.getItem(`uptime_${sessionId}`)
            if (savedTime) setUpTimeSeconds(parseInt(savedTime, 10))

            const savedStatus = sessionStorage.getItem(`status_${sessionId}`)
            if (savedStatus) {
                setStatus(savedStatus as 'confused' | 'neutral' | 'following')
                setIsCalibrating(false) // Skip calibration if we have a status (it will silently re-calibrate in bg)
            }
        }
    }, [sessionId])

    // Save UpTime
    useEffect(() => {
        if (upTimeSeconds > 0) {
            sessionStorage.setItem(`uptime_${sessionId}`, upTimeSeconds.toString())
        }
    }, [upTimeSeconds, sessionId])

    // Save Status
    useEffect(() => {
        if (status !== 'calibrating') {
            sessionStorage.setItem(`status_${sessionId}`, status)
        }
    }, [status, sessionId])

    // MediaPipe State
    const landmarkerRef = useRef<FaceLandmarker | null>(null)
    const lastBroadcastRef = useRef<number>(0)
    const loopsRef = useRef<number>(0)
    const noFaceFramesRef = useRef<number>(0)

    // Calibration Data
    const calibrationDataRef = useRef<{
        brow: number[], squint: number[], frown: number[], press: number[],
        worry: number[], tension: number[]
    }>({ brow: [], squint: [], frown: [], press: [], worry: [], tension: [] })

    // Head Shake Buffer
    const noseXHistoryRef = useRef<number[]>([])

    // Up Time Logic (Window Visibility)
    useEffect(() => {
        if (isTeacher) return

        const timer = setInterval(() => {
            if (!document.hidden) {
                setUpTimeSeconds(prev => prev + 1)
            }
        }, 1000)

        return () => clearInterval(timer)
    }, [isTeacher])

    useEffect(() => {
        if (isTeacher) return

        let animationFrameId: number

        // 1. Filter out noisy TFLite/XNNPACK logs
        const originalConsoleError = console.error
        console.error = (...args) => {
            if (args && args[0] && typeof args[0] === 'string' && args[0].includes('TensorFlow Lite XNNPACK delegate')) {
                return
            }
            originalConsoleError(...args)
        }

        const broadcastScore = async (score: number) => {
            if (!channel) return
            try {
                await channel.send({
                    type: 'broadcast',
                    event: 'telemetry',
                    payload: {
                        userId,
                        score,
                        timestamp: Date.now()
                    }
                })
            } catch (err) {
                originalConsoleError("Failed to send telemetry", err)
            }
        }

        const predictWebcam = async () => {
            if (!landmarkerRef.current || !videoRef.current) return

            try {
                if (videoRef.current.readyState < 2) return

                const startTimeMs = performance.now()
                let results;
                try {
                    results = landmarkerRef.current.detectForVideo(videoRef.current, startTimeMs)
                } catch (e) {
                    results = undefined
                }

                if (results && results.faceBlendshapes && results.faceBlendshapes.length > 0) {
                    // Face Found
                    noFaceFramesRef.current = 0
                    if (status === 'absent') setStatus('present')

                    const shapes = results.faceBlendshapes[0].categories
                    const landmarks = results.faceLandmarks[0]

                    // --- 1. Expression Extraction ---
                    const get = (name: string) => shapes.find(s => s.categoryName === name)?.score || 0

                    const browDown = (get('browDownLeft') + get('browDownRight')) / 2
                    const squint = (get('eyeSquintLeft') + get('eyeSquintRight')) / 2
                    const frown = (get('mouthFrownLeft') + get('mouthFrownRight')) / 2
                    const press = (get('mouthPressLeft') + get('mouthPressRight')) / 2
                    const pucker = get('mouthPucker')
                    const stretch = (get('mouthStretchLeft') + get('mouthStretchRight')) / 2
                    const worry = get('browInnerUp')
                    const tension = (
                        get('noseSneerLeft') + get('noseSneerRight') +
                        get('chinRaiser') +
                        get('cheekSquintLeft') + get('cheekSquintRight')
                    ) / 4
                    const smile = (get('mouthSmileLeft') + get('mouthSmileRight')) / 2
                    const jawOpen = get('jawOpen')

                    // --- 2. Head Shake Detection ---
                    let headShakeScore = 0;
                    if (landmarks && landmarks.length > 1) {
                        const noseTipX = landmarks[1].x
                        noseXHistoryRef.current.push(noseTipX)
                        if (noseXHistoryRef.current.length > 30) noseXHistoryRef.current.shift()

                        if (noseXHistoryRef.current.length > 10) {
                            const max = Math.max(...noseXHistoryRef.current)
                            const min = Math.min(...noseXHistoryRef.current)
                            const range = max - min
                            if (range > 0.05) {
                                headShakeScore = Math.min(1, range * 8)
                            }
                        }
                    }

                    // --- 3. Calibration vs Monitoring ---

                    // Logic Phase 1: Calibration
                    if (loopsRef.current < 150) {
                        calibrationDataRef.current.brow.push(browDown)
                        calibrationDataRef.current.squint.push(squint)
                        calibrationDataRef.current.frown.push(frown)
                        calibrationDataRef.current.press.push(press)
                        calibrationDataRef.current.worry.push(worry)
                        calibrationDataRef.current.tension.push(tension)
                        loopsRef.current++

                        if (loopsRef.current === 150) {
                            const avg = (arr: number[]) => arr.reduce((a, b) => a + b, 0) / arr.length
                            baselineRef.current = {
                                brow: avg(calibrationDataRef.current.brow),
                                squint: avg(calibrationDataRef.current.squint),
                                frown: avg(calibrationDataRef.current.frown),
                                press: avg(calibrationDataRef.current.press),
                                worry: avg(calibrationDataRef.current.worry),
                                tension: avg(calibrationDataRef.current.tension)
                            }
                            setIsCalibrating(false)
                            setStatus('present')
                            console.log("Confusion Sensor Calibrated. Baseline:", baselineRef.current)
                        }
                    }
                    // Logic Phase 2: Monitoring
                    else if (baselineRef.current) {
                        const base = baselineRef.current

                        const d_brow = Math.max(0, browDown - base.brow)
                        const d_squint = Math.max(0, squint - base.squint)
                        const d_frown = Math.max(0, frown - base.frown)
                        const d_press = Math.max(0, press - base.press)
                        const d_worry = Math.max(0, worry - base.worry)
                        const d_tension = Math.max(0, tension - base.tension)
                        const d_pucker = pucker
                        const d_stretch = stretch

                        let rawScore =
                            (d_brow * 0.3) +
                            (d_squint * 0.2) +
                            (d_frown * 0.6) +
                            (d_press * 0.4) +
                            (d_pucker * 0.2) +
                            (d_stretch * 0.2) +
                            (d_worry * 0.45) +
                            (d_tension * 0.3) +
                            (headShakeScore * 0.3) +
                            (jawOpen * 0.075)

                        const sensitivity = Math.pow(rawScore, 0.75)
                        let percentScore = Math.min(100, Math.round(sensitivity * 240))

                        if (smile > 0.4) percentScore = 0

                        setDebugScore(percentScore)

                        const now = Date.now()
                        if (now - lastBroadcastRef.current > 3000) {
                            broadcastScore(percentScore)
                            lastBroadcastRef.current = now
                        }
                    }
                } else {
                    // No Face Detected
                    noFaceFramesRef.current++

                    if (noFaceFramesRef.current > 30) {
                        if (status !== 'absent') setStatus('absent')
                        if (!isCalibrating) {
                            setDebugScore(50)
                            const now = Date.now()
                            if (now - lastBroadcastRef.current > 3000) {
                                broadcastScore(50)
                                lastBroadcastRef.current = now
                            }
                        }
                    }
                }
            } catch (err) {
                // Suppress loop errors
            }

            if (!isTeacher) {
                animationFrameId = requestAnimationFrame(predictWebcam)
            }
        }

        const setupMediaPipe = async () => {
            try {
                const filesetResolver = await FilesetResolver.forVisionTasks(
                    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/wasm"
                )

                landmarkerRef.current = await FaceLandmarker.createFromOptions(filesetResolver, {
                    baseOptions: {
                        modelAssetPath: `https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task`,
                        delegate: "GPU"
                    },
                    outputFaceBlendshapes: true,
                    outputFaceLandmarks: true,
                    runningMode: "VIDEO",
                    numFaces: 1
                })

                startCamera()
            } catch (error) {
                originalConsoleError("Failed to load MediaPipe:", error)
            }
        }

        const startCamera = async () => {
            if (!videoRef.current) return
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ video: true })
                videoRef.current.srcObject = stream
                videoRef.current.addEventListener("loadeddata", predictWebcam)
            } catch (err) {
                originalConsoleError("Error accessing webcam for confusion sensor:", err)
            }
        }

        setupMediaPipe()

        return () => {
            console.error = originalConsoleError
            if (videoRef.current && videoRef.current.srcObject) {
                const tracks = (videoRef.current.srcObject as MediaStream).getTracks()
                tracks.forEach(track => track.stop())
            }
            if (animationFrameId) cancelAnimationFrame(animationFrameId)
        }
    }, [isTeacher, channel, userId])

    if (isTeacher) return null

    // Format Seconds to MM:SS
    const formatTime = (totalSeconds: number) => {
        const mins = Math.floor(totalSeconds / 60)
        const secs = totalSeconds % 60
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
    }

    const containerClass = className || "fixed top-24 left-6 z-[40] pointer-events-none transition-all duration-500 ease-in-out hover:scale-105"

    return (
        <div className={containerClass}>
            <div className="flex rounded-xl overflow-hidden shadow-2xl border-2 border-white/20 backdrop-blur-3xl bg-black/40">
                {/* Video Feed - Increased Size (w-[480px]) */}
                <div className="relative">
                    <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        muted
                        className="w-[480px] aspect-video object-cover transform -scale-x-100 block"
                    />
                    {/* Overlay: Calibration Status */}
                    {isCalibrating && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm">
                            <div className="flex flex-col items-center gap-2">
                                <div className="w-8 h-8 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" />
                                <span className="text-indigo-200 text-xs font-medium">Calibrating AI...</span>
                            </div>
                        </div>
                    )}
                </div>

                {/* Metrics Sidebar - Fits Height of Video */}
                <div className="w-40 border-l border-white/10 flex flex-col justify-between p-4 bg-slate-900/50 backdrop-blur-md">

                    {/* 1. Confusion Rate */}
                    <div>
                        <span className="text-[10px] text-slate-300 font-bold uppercase tracking-wider block mb-1">Confusion</span>
                        <div className={`text-4xl font-black tracking-tight ${debugScore > 50 ? 'text-rose-400' :
                            debugScore > 20 ? 'text-yellow-400' : 'text-emerald-400'
                            }`}>
                            {debugScore}%
                        </div>
                    </div>

                    {/* 2. Up Time */}
                    <div>
                        <span className="text-[10px] text-slate-300 font-bold uppercase tracking-wider block mb-1 flex items-center gap-1">
                            <Clock className="w-3 h-3" /> Up Time
                        </span>
                        <div className="text-white font-mono text-lg">
                            {formatTime(upTimeSeconds)}
                        </div>
                    </div>

                    {/* 3. Global Attendance Status */}
                    <div>
                        <span className="text-[10px] text-slate-300 font-bold uppercase tracking-wider block mb-2">Attendance</span>
                        <div className={`flex items-center gap-2 text-xs font-bold px-3 py-2 rounded-lg border ${status === 'present' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' :
                            status === 'absent' ? 'bg-rose-500/20 text-rose-300 border-rose-500/30' :
                                'bg-yellow-500/20 text-yellow-300 border-yellow-500/30'
                            }`}>
                            {status === 'present' && <CheckCircle2 className="w-4 h-4" />}
                            {status === 'absent' && <AlertCircle className="w-4 h-4" />}
                            {status === 'present' ? 'PRESENT' : status === 'absent' ? 'ABSENT' : 'READY'}
                        </div>
                    </div>

                </div>
            </div>
        </div>
    )
}
