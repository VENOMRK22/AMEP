'use client'

import React, { useState, useRef, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useRealtimeSubscription } from '@/hooks/use-realtime-subscription'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Send, AlertTriangle, Loader2, MessageSquare } from 'lucide-react'
import { toast } from 'sonner'
import { sendTeamMessage, getTeamMessages, TeamMessage } from '@/app/actions/chat-actions'

interface TeamChatProps {
    teamId: string
    initialMessages: TeamMessage[]
    currentUserId: string
}

export function TeamChat({ teamId, initialMessages, currentUserId }: TeamChatProps) {
    const [messages, setMessages] = useState<TeamMessage[]>(initialMessages)
    const [newMessage, setNewMessage] = useState('')
    const [isSending, setIsSending] = useState(false)
    const [isRefreshing, setIsRefreshing] = useState(false)
    const scrollRef = useRef<HTMLDivElement>(null)
    const lastMessageRef = useRef<number>(messages.length)

    // Subscribe to real-time updates
    useRealtimeSubscription<TeamMessage>(
        'team_messages',
        `team_id=eq.${teamId}`,
        (newMessage) => setMessages(prev => [...prev, newMessage]),
        (updatedMessage) => setMessages(prev => prev.map(m => m.id === updatedMessage.id ? updatedMessage : m)),
        (deletedMessage) => setMessages(prev => prev.filter(m => m.id !== deletedMessage.id))
    )

    // Initial fetch
    useEffect(() => {
        const fetchMessages = async () => {
            const { data } = await supabase
                .from('team_messages')
                .select('*')
                .eq('team_id', teamId)
                .order('created_at', { ascending: true })
            
            if (data) {
                setMessages(data)
            }
        }
        fetchMessages()
    }, [teamId])


    // Auto-scroll to bottom on new messages
    useEffect(() => {
        if (scrollRef.current && messages.length > lastMessageRef.current) {
            const scrollContainer = scrollRef.current.querySelector('[data-radix-scroll-area-viewport]')
            if (scrollContainer) {
                scrollContainer.scrollTop = scrollContainer.scrollHeight
            }
        }
        lastMessageRef.current = messages.length
    }, [messages])

    async function handleSend(isReport: boolean = false) {
        if (!newMessage.trim()) return

        const msgContent = newMessage.trim()
        setNewMessage('') // Clear immediately for UX
        setIsSending(true)

        // Optimistic Update
        const optimisticId = 'opt-' + Date.now()
        const optimisticMsg: TeamMessage = {
            id: optimisticId,
            sender_id: currentUserId,
            sender_name: 'You',
            content: msgContent,
            is_report: isReport,
            created_at: new Date().toISOString()
        }

        setMessages(prev => [...prev, optimisticMsg])

        const result = await sendTeamMessage(teamId, msgContent, isReport)

        if (!result.success) {
            toast.error('Failed to send message')
            // Remove optimistic message
            setMessages(prev => prev.filter(m => m.id !== optimisticId))
            setNewMessage(msgContent) // Restore text
        } else {
            // refresh immediately to get real ID
            const updated = await getTeamMessages(teamId)
            setMessages(updated)

            if (isReport) {
                toast.success('Report sent to teacher!')
            }
        }
        setIsSending(false)
    }

    function formatTime(dateString: string) {
        const date = new Date(dateString)
        return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
    }

    function formatDate(dateString: string) {
        const date = new Date(dateString)
        const today = new Date()
        const yesterday = new Date(today)
        yesterday.setDate(yesterday.getDate() - 1)

        if (date.toDateString() === today.toDateString()) {
            return 'Today'
        } else if (date.toDateString() === yesterday.toDateString()) {
            return 'Yesterday'
        }
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    }

    // Group messages by date
    const groupedMessages: { date: string, messages: TeamMessage[] }[] = []
    let currentDate = ''
    messages.forEach(msg => {
        const msgDate = formatDate(msg.created_at)
        if (msgDate !== currentDate) {
            currentDate = msgDate
            groupedMessages.push({ date: msgDate, messages: [msg] })
        } else {
            groupedMessages[groupedMessages.length - 1].messages.push(msg)
        }
    })

    return (
        <Card className="h-[500px] flex flex-col shadow-sm">
            <CardHeader className="border-b py-4 bg-white rounded-t-lg z-10">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center border border-indigo-100">
                            <MessageSquare className="w-5 h-5 text-indigo-600" />
                        </div>
                        <div>
                            <CardTitle className="text-base font-semibold text-gray-900">Team Chat</CardTitle>
                            <div className="flex items-center gap-2">
                                <span className="relative flex h-2 w-2">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                                </span>
                                <p className="text-xs text-gray-500">{messages.length} messages</p>
                            </div>
                        </div>
                    </div>
                </div>
            </CardHeader>

            {/* Messages Area */}
            <CardContent className="flex-1 p-0 overflow-hidden bg-gray-50/50 relative">
                <ScrollArea className="h-full p-4" ref={scrollRef}>
                    {messages.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-center py-12">
                            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                                <MessageSquare className="w-8 h-8 text-gray-300" />
                            </div>
                            <h3 className="text-sm font-semibold text-gray-900">No messages yet</h3>
                            <p className="text-xs text-gray-500 mt-1">Start the conversation with your team!</p>
                        </div>
                    ) : (
                        <div className="space-y-6 pb-2">
                            {groupedMessages.map((group, i) => (
                                <div key={i}>
                                    <div className="flex items-center gap-2 mb-4 justify-center">
                                        <span className="text-[10px] font-medium text-gray-400 bg-gray-100 px-2 py-1 rounded-full uppercase tracking-wider">
                                            {group.date}
                                        </span>
                                    </div>
                                    <div className="space-y-3">
                                        {group.messages.map(msg => {
                                            const isOwn = msg.sender_id === currentUserId
                                            return (
                                                <div
                                                    key={msg.id}
                                                    className={`flex gap-3 ${isOwn ? 'flex-row-reverse' : ''}`}
                                                >
                                                    <Avatar className="w-8 h-8 shrink-0 border-2 border-white shadow-sm">
                                                        <AvatarFallback className={`text-[10px] font-bold ${isOwn ? 'bg-indigo-100 text-indigo-700' : 'bg-white text-gray-700'}`}>
                                                            {msg.sender_name.charAt(0).toUpperCase()}
                                                        </AvatarFallback>
                                                    </Avatar>
                                                    <div className={`max-w-[75%] ${isOwn ? 'items-end' : 'items-start'} flex flex-col`}>
                                                        <div className="flex items-center gap-1.5 mb-1 px-1">
                                                            <span className={`text-[10px] font-semibold ${isOwn ? 'text-indigo-600' : 'text-gray-700'}`}>
                                                                {isOwn ? 'You' : msg.sender_name}
                                                            </span>
                                                            <span className="text-[10px] text-gray-400">{formatTime(msg.created_at)}</span>
                                                        </div>
                                                        <div className={`
                                                            relative px-3 py-2 text-sm shadow-sm
                                                            ${isOwn
                                                                ? 'bg-indigo-600 text-white rounded-2xl rounded-tr-sm'
                                                                : 'bg-white text-gray-800 rounded-2xl rounded-tl-sm border border-gray-100'}
                                                            ${msg.is_report ? 'border-2 border-red-400 bg-red-50 text-red-900' : ''}
                                                        `}>
                                                            {msg.content}
                                                            {msg.is_report && (
                                                                <div className="flex items-center gap-1 mt-1 text-[10px] font-bold text-red-600 uppercase tracking-wider">
                                                                    <AlertTriangle className="w-3 h-3" /> Reported
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            )
                                        })}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </ScrollArea>
            </CardContent>

            {/* Input Area */}
            <div className="p-3 border-t bg-white">
                <div className="flex gap-2 items-end">
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleSend(true)}
                        disabled={isSending || !newMessage.trim()}
                        className="text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors h-10 w-10 shrink-0"
                        title="Flag as Report"
                    >
                        <AlertTriangle className="w-5 h-5" />
                    </Button>

                    <div className="flex-1 relative">
                        <Input
                            placeholder="Type a message..."
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                    e.preventDefault()
                                    handleSend(false)
                                }
                            }}
                            disabled={isSending}
                            className="pr-10 py-5 bg-gray-50 border-gray-200 focus-visible:ring-indigo-500 focus-visible:ring-offset-0"
                        />
                    </div>

                    <Button
                        onClick={() => handleSend(false)}
                        disabled={isSending || !newMessage.trim()}
                        className={`h-10 w-10 p-0 rounded-full shrink-0 ${isSending ? 'bg-indigo-400' : 'bg-indigo-600 hover:bg-indigo-700 shadow-md hover:shadow-lg transition-all'}`}
                    >
                        {isSending ? <Loader2 className="w-4 h-4 animate-spin text-white" /> : <Send className="w-4 h-4 text-white ml-0.5" />}
                    </Button>
                </div>
            </div>
        </Card>
    )
}
