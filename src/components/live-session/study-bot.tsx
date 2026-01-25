'use client'

import { useState, useRef, useEffect } from 'react'
import { Send, Bot, User, Loader2, Sparkles, AlertTriangle } from 'lucide-react'
import { chatWithStudyBot, type ChatMessage } from '@/app/actions/study-bot'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'

export function StudyBot() {
    const [messages, setMessages] = useState<ChatMessage[]>([
        { role: 'assistant', content: "I am your AI Study Assistant. I am here STRICTLY for academic help. No distractions." }
    ])
    const [input, setInput] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const scrollRef = useRef<HTMLDivElement>(null)

    // Auto-scroll to bottom
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight
        }
    }, [messages])

    const handleSend = async () => {
        if (!input.trim() || isLoading) return

        const userMsg: ChatMessage = { role: 'user', content: input }
        setMessages(prev => [...prev, userMsg])
        setInput('')
        setIsLoading(true)

        try {
            // Include last 5 messages for context to save tokens, or full history if needed
            // For now, sending recent history
            const history = [...messages, userMsg].slice(-6)

            const result = await chatWithStudyBot(history)

            if (result.error) {
                toast.error(result.error)
            } else if (result.reply) {
                setMessages(prev => [...prev, { role: 'assistant', content: result.reply }])
            }
        } catch (err) {
            toast.error("Failed to reach AI. Please try again.")
        } finally {
            setIsLoading(false)
        }
    }

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            handleSend()
        }
    }

    return (
        <div className="flex flex-col h-full bg-slate-50 relative overflow-hidden">
            {/* Header */}
            <div className="flex items-center gap-3 px-4 py-3 bg-white border-b border-gray-200 shrink-0">
                <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-200">
                    <Sparkles className="w-4 h-4 text-white" />
                </div>
                <div>
                    <h3 className="font-bold text-gray-900 text-sm">AI Tutor</h3>
                    <p className="text-[10px] text-gray-500 font-medium flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                        ONLINE • STRICT MODE
                    </p>
                </div>
            </div>

            {/* Messages Area */}
            <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto p-4 space-y-4"
            >
                {messages.map((msg, i) => {
                    const isBot = msg.role === 'assistant'
                    return (
                        <div
                            key={i}
                            className={`flex gap-3 ${isBot ? 'bg-white' : 'bg-indigo-50 flex-row-reverse'} p-3 rounded-2xl border border-gray-100 shadow-sm max-w-[85%] ${!isBot && 'ml-auto'}`}
                        >
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${isBot ? 'bg-indigo-100 text-indigo-600' : 'bg-gray-200 text-gray-600'}`}>
                                {isBot ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                            </div>
                            <div className="space-y-1">
                                <p className={`text-xs font-bold ${isBot ? 'text-indigo-600' : 'text-gray-600'}`}>
                                    {isBot ? 'AI Tutor' : 'You'}
                                </p>
                                <div className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">
                                    {msg.content}
                                </div>
                            </div>
                        </div>
                    )
                })}

                {isLoading && (
                    <div className="flex gap-3 bg-white p-3 rounded-2xl border border-gray-100 shadow-sm max-w-[85%]">
                        <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
                            <Bot className="w-4 h-4" />
                        </div>
                        <div className="flex items-center gap-2">
                            <Loader2 className="w-4 h-4 text-indigo-500 animate-spin" />
                            <span className="text-xs text-gray-400">Thinking...</span>
                        </div>
                    </div>
                )}
            </div>

            {/* Input Area */}
            <div className="p-3 bg-white border-t border-gray-200 shrink-0">
                <div className="relative flex items-center gap-2">
                    <input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Ask a study doubt..."
                        className="flex-1 bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all placeholder:text-gray-400"
                    />
                    <Button
                        onClick={handleSend}
                        disabled={isLoading || !input.trim()}
                        className="h-11 w-11 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white p-0 shadow-lg shadow-indigo-200 disabled:opacity-50 disabled:shadow-none transition-all"
                    >
                        <Send className="w-4 h-4" />
                    </Button>
                </div>
                <div className="text-[9px] text-center text-gray-400 mt-2 flex items-center justify-center gap-1">
                    <AlertTriangle className="w-2.5 h-2.5" />
                    Study related topics only. Other inputs will be rejected.
                </div>
            </div>
        </div>
    )
}
