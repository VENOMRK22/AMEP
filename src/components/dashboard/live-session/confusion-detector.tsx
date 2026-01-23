'use client'

import { useEffect, useRef, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Brain } from 'lucide-react'
import { updateConfusionScore } from '@/app/actions/session-actions'

// Load face-api via CDN to avoid heavy bundle
const FACE_API_CDN = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/dist/face-api.js'

export default function ConfusionDetector({ sessionId }: { sessionId: string }) {
    const videoRef = useRef<HTMLVideoElement>(null)
    const [status, setStatus] = useState('Initializing AI...')
    const [score, setScore] = useState(0)
    const [debug, setDebug] = useState('')

    useEffect(() => {
        let interval: NodeJS.Timeout
        let isRunning = true

        const loadScript = () => {
            if (document.getElementById('face-api-script')) {
                initFaceApi()
                return
            }
            const script = document.createElement('script')
            script.id = 'face-api-script'
            script.src = FACE_API_CDN
            script.onload = () => initFaceApi()
            document.body.appendChild(script)
        }

        const initFaceApi = async () => {
            if (!isRunning) return
            try {
                // @ts-ignore
                const faceapi = window.faceapi
                
                setStatus('Loading models...')
                // Use the author's demo model path which is reliable
                const modelPath = 'https://vladmandic.github.io/face-api/model'
                await faceapi.nets.tinyFaceDetector.loadFromUri(modelPath)
                await faceapi.nets.faceExpressionNet.loadFromUri(modelPath)

                setStatus('Starting camera...')
                const stream = await navigator.mediaDevices.getUserMedia({ video: true })
                
                if (videoRef.current) {
                    videoRef.current.srcObject = stream
                    videoRef.current.onloadedmetadata = () => {
                        videoRef.current?.play()
                        startDetection(faceapi)
                    }
                }
            } catch (err: any) {
                console.error(err)
                setStatus(`Error: ${err.message || 'Failed to load AI'}`)
            }
        }

        const startDetection = async (faceapi: any) => {
            setStatus('Analyzing Focus...')
            
            interval = setInterval(async () => {
                if (!videoRef.current || videoRef.current.paused || videoRef.current.ended) return

                const detections = await faceapi.detectAllFaces(
                    videoRef.current, 
                    new faceapi.TinyFaceDetectorOptions()
                ).withFaceExpressions()

                if (detections && detections.length > 0) {
                    const expressions = detections[0].expressions
                    
                    // Heuristic: Confusion = Surprised + Sad + Fearful (sum of "negative/confused" probabilities)
                    const { 
                        surprised = 0, 
                        sad = 0, 
                        fearful = 0, 
                        happy = 0 
                    } = expressions

                    console.log('AI Expressions:', { surprised, sad, fearful, happy })

                    // Since face-api expressions sum to ~1, we shouldn't divide by 3 if we want max 100%
                    let rawScore = (surprised + sad + fearful) 

                    // Boost the signal a bit since models are often conservative
                    rawScore = rawScore * 1.2 

                    if (happy > 0.5) rawScore = 0 // If happy, probably not confused

                    const finalScore = Math.min(100, Math.round(rawScore * 100))
                    
                    setScore(finalScore)
                    setDebug(`S:${surprised.toFixed(1)} Sd:${sad.toFixed(1)} H:${happy.toFixed(1)}`)
                    
                    // Upload score
                    await updateConfusionScore(sessionId, finalScore)
                }
            }, 3000) // Poll every 3s
        }

        loadScript()

        return () => {
            isRunning = false
            clearInterval(interval)
            // Stop camera
            if (videoRef.current && videoRef.current.srcObject) {
                const tracks = (videoRef.current.srcObject as MediaStream).getTracks()
                tracks.forEach(track => track.stop())
            }
        }
    }, [sessionId])

    return (
        <Card className="border-indigo-100 bg-indigo-50/50">
            <CardContent className="p-4 pt-4 text-center">
                <div className="flex items-center justify-center gap-2 mb-2 text-indigo-900 font-semibold">
                    <Brain className="w-5 h-5" />
                    AI Confusion Detector
                </div>
                <div className="text-sm text-indigo-600 mb-2">{status}</div>
                <div className="text-xs text-gray-400 font-mono hidden">{debug}</div>
                
                {/* Hidden processing video */}
                <div className="relative w-32 h-24 bg-black rounded-lg mx-auto overflow-hidden opacity-50">
                    <video 
                        ref={videoRef} 
                        muted 
                        playsInline 
                        className="w-full h-full object-cover"
                    />
                     <div className="absolute inset-0 flex items-center justify-center bg-black/30 text-white font-bold text-lg">
                        {score}%
                    </div>
                </div>
                <p className="text-xs text-indigo-400 mt-2">
                    Analyzing facial expressions to help teacher pace the class.
                    <br/>(Video stays on your device)
                </p>
            </CardContent>
        </Card>
    )
}
