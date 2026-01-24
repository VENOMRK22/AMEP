'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Send, User, MessageSquare, RefreshCw } from 'lucide-react'
import { RealtimeChannel } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/client'
import { sendLiveMessage, getLiveMessages, type ChatMessage } from '@/app/actions/live-chat-actions'
import { toast } from 'sonner'

interface LiveChatProps {
    sessionId: string
    channel: RealtimeChannel | null
    userId: string
    isTeacher: boolean
}

// Ensure loadHistory is accessible by defining it properly or using strict ordering
export function LiveChat({ sessionId, userId, isTeacher }: Omit<LiveChatProps, 'channel'> & { channel?: any }) {
    const [messages, setMessages] = useState<ChatMessage[]>([])
    const [inputText, setInputText] = useState('')
    const [isLoading, setIsLoading] = useState(true)
    const [isSending, setIsSending] = useState(false)
    const scrollRef = useRef<HTMLDivElement>(null)

    // Scroll to bottom on new message
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollIntoView({ behavior: 'smooth' })
        }
    }, [messages])

    // Load initial messages - Defined UP FRONT
    const loadHistory = useCallback(async () => {
        setIsLoading(true)
        try {
            const history = await getLiveMessages(sessionId)
            console.log('📜 [Chat] Loaded history:', history.length)
            setMessages(history)
        } catch (err) {
            console.error('Failed to load chat history', err)
        } finally {
            setIsLoading(false)
        }
    }, [sessionId])

    // Initial Load
    useEffect(() => {
        loadHistory()
    }, [loadHistory])

    // Realtime Listener - INDEPENDENT CHANNEL
    useEffect(() => {
        const supabase = createClient()
        console.log('💬 [Chat] Initializing separate chat channel...')

        const chatChannel = supabase.channel(`chat_${sessionId}`)
            .on(
                'postgres_changes',
                {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'live_session_messages',
                    filter: `session_id=eq.${sessionId}`
                },
                (payload) => {
                    console.log('⚡ [Chat] Realtime INSERT:', payload)
                    const newMsg = payload.new as ChatMessage
                    setMessages(prev => {
                        if (prev.some(m => m.id === newMsg.id)) return prev
                        return [...prev, newMsg]
                    })
                }
            )
            .subscribe((status) => {
                console.log(`💬 [Chat] Channel Status: ${status}`)
            })

        return () => {
            console.log('💬 [Chat] Cleaning up channel')
            supabase.removeChannel(chatChannel)
        }
    }, [sessionId])

    const handleSend = async (e?: React.FormEvent) => {
        e?.preventDefault()
        if (!inputText.trim() || isSending) return

        const content = inputText.trim()
        setInputText('') // Clear immediately
        setIsSending(true)

        // Optimistic Update
        const tempId = crypto.randomUUID()
        const optimisticMsg: ChatMessage = {
            id: tempId,
            session_id: sessionId,
            user_id: userId,
            full_name: 'Me', // Temporary, will be updated by real message
            content: content,
            is_system: false,
            created_at: new Date().toISOString()
        }

        // Add optimistic
        setMessages(prev => [...prev, optimisticMsg])

        try {
            await sendLiveMessage(sessionId, content)
        } catch (err) {
            toast.error("Failed to send message")
            setInputText(content) // Restore text
            // Remove optimistic on fail
            setMessages(prev => prev.filter(m => m.id !== tempId))
        } finally {
            setIsSending(false)
        }
    }

    return (
        <div className="flex flex-col h-full bg-white">
            {/* Header */}
            <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-indigo-600" />
                    Live Chat
                </h3>
                <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-400">
                        {messages.length} messages
                    </span>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 text-gray-400 hover:text-gray-600"
                        onClick={loadHistory}
                    >
                        <RefreshCw className={`w-3 h-3 ${isLoading ? 'animate-spin' : ''}`} />
                    </Button>
                </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-hidden relative">
                <ScrollArea className="h-full p-4">
                    <div className="space-y-4">
                        {isLoading && (
                            <div className="text-center text-xs text-gray-400 py-4">Loading history...</div>
                        )}

                        {!isLoading && messages.length === 0 && (
                            <div className="text-center text-gray-400 py-8">
                                <p className="text-sm">No messages yet.</p>
                                <p className="text-xs">Be the first to say hello! 👋</p>
                            </div>
                        )}

                        {messages.map((msg, idx) => {
                            const isMe = msg.user_id === userId
                            const isSystem = msg.is_system

                            if (isSystem) {
                                return (
                                    <div key={msg.id} className="flex justify-center my-2">
                                        <span className="bg-gray-100 text-gray-500 text-[10px] px-2 py-1 rounded-full">
                                            {msg.content}
                                        </span>
                                    </div>
                                )
                            }

                            return (
                                <div key={msg.id} className={`flex gap-3 ${isMe ? 'flex-row-reverse' : ''}`}>
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${isMe ? 'bg-indigo-100 text-indigo-600' : 'bg-gray-100 text-gray-500'}`}>
                                        <User className="w-4 h-4" />
                                    </div>
                                    <div className={`flex flex-col max-w-[80%] ${isMe ? 'items-end' : 'items-start'}`}>
                                        <div className="flex items-baseline gap-2 mb-1">
                                            <span className="text-xs font-semibold text-gray-900">
                                                {isMe ? 'You' : msg.full_name}
                                            </span>
                                            <span className="text-[10px] text-gray-400">
                                                {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                        </div>
                                        <div className={`px-3 py-2 rounded-2xl text-sm ${isMe ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-gray-100 text-gray-700 rounded-tl-none'}`}>
                                            {msg.content}
                                        </div>
                                    </div>
                                </div>
                            )
                        })}
                        <div ref={scrollRef} />
                    </div>
                </ScrollArea>
            </div>

            {/* Input Area */}
            < form onSubmit={handleSend} className="p-3 border-t border-gray-100 bg-gray-50/50" >
                <div className="flex gap-2">
                    <Input
                        value={inputText}
                        onChange={e => setInputText(e.target.value)}
                        placeholder="Type a message..."
                        className="bg-white border-gray-200 focus:border-indigo-300 focus:ring-indigo-100"
                        disabled={isSending}
                    />
                    <Button
                        type="submit"
                        size="icon"
                        className="bg-indigo-600 hover:bg-indigo-700 shrink-0"
                        disabled={!inputText.trim() || isSending}
                    >
                        <Send className="w-4 h-4" />
                    </Button>
                </div>
            </form >
        </div >
    )
}
