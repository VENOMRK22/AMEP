'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { updateSentiment, sendHeartbeat } from '../actions'
import { Smile, Frown, Meh } from 'lucide-react'

export function StudentPulseControls({ sessionId, embedded = false }: { sessionId: string, embedded?: boolean }) {
    const [sentiment, setSentiment] = useState<'green' | 'yellow' | 'red'>('green')
    const [isSending, setIsSending] = useState(false)

    // Load persisted sentiment on mount
    useEffect(() => {
        const saved = localStorage.getItem(`sentiment_${sessionId}`)
        if (saved && ['green', 'yellow', 'red'].includes(saved)) {
            setSentiment(saved as 'green' | 'yellow' | 'red')
        }
    }, [sessionId])

    // Handle Sentiment Toggle
    const handleSentimentChange = async (newSentiment: 'green' | 'yellow' | 'red') => {
        setSentiment(newSentiment)
        localStorage.setItem(`sentiment_${sessionId}`, newSentiment)

        setIsSending(true)
        try {
            await updateSentiment(sessionId, newSentiment)
        } catch (error) {
            console.error('Failed to update sentiment', error)
        } finally {
            setIsSending(false)
        }
    }

    if (embedded) {
        return (
            <div className="flex flex-col items-center gap-4 mt-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="bg-white/50 backdrop-blur-sm rounded-2xl border border-gray-100 p-2 inline-flex gap-2 shadow-sm">
                    <PulseButton
                        active={sentiment === 'green'}
                        color="bg-emerald-500"
                        textColor="text-emerald-500"
                        onClick={() => handleSentimentChange('green')}
                        label="I'm Good"
                        icon={Smile}
                    />
                    <PulseButton
                        active={sentiment === 'yellow'}
                        color="bg-amber-400"
                        textColor="text-amber-500"
                        onClick={() => handleSentimentChange('yellow')}
                        label="Too Fast"
                        icon={Meh}
                    />
                    <PulseButton
                        active={sentiment === 'red'}
                        color="bg-rose-500"
                        textColor="text-rose-500"
                        onClick={() => handleSentimentChange('red')}
                        label="Confused"
                        icon={Frown}
                    />
                </div>
                <p className="text-xs text-gray-400 font-medium">How are you finding the pace?</p>
            </div>
        )
    }

    return (
        <div className="fixed bottom-8 left-8 z-50 animate-in slide-in-from-bottom duration-500">
            <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-gray-100 p-1.5 flex flex-col gap-2">
                <div className="bg-gray-50 rounded-xl p-3 text-center mb-1">
                    <span className="text-[10px] uppercase tracking-wider font-bold text-gray-400 block">Understanding</span>
                </div>

                <div className="flex gap-1.5">
                    <PulseButton
                        active={sentiment === 'green'}
                        color="bg-emerald-500"
                        textColor="text-emerald-500"
                        onClick={() => handleSentimentChange('green')}
                        label="I'm Good"
                        icon={Smile}
                    />
                    <PulseButton
                        active={sentiment === 'yellow'}
                        color="bg-amber-400"
                        textColor="text-amber-500"
                        onClick={() => handleSentimentChange('yellow')}
                        label="Too Fast"
                        icon={Meh}
                    />
                    <PulseButton
                        active={sentiment === 'red'}
                        color="bg-rose-500"
                        textColor="text-rose-500"
                        onClick={() => handleSentimentChange('red')}
                        label="Confused"
                        icon={Frown}
                    />
                </div>
            </div>
        </div>
    )
}

function PulseButton({ active, color, textColor, onClick, icon: Icon, label }: any) {
    return (
        <button
            onClick={onClick}
            className={`
                flex flex-col items-center justify-center w-20 h-20 rounded-xl transition-all duration-300 group
                ${active
                    ? `${color} text-white shadow-md scale-105`
                    : 'bg-white hover:bg-gray-50 text-gray-300 hover:text-gray-400'
                }
            `}
        >
            <Icon className={`w-7 h-7 mb-1.5 transition-transform ${active ? 'scale-110' : 'group-hover:scale-110'} ${!active && textColor}`} strokeWidth={2.5} />
            <span className={`text-[10px] font-bold ${!active && 'text-gray-400'}`}>{label}</span>
        </button>
    )
}
