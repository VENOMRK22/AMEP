'use client'

import React, { useState, useRef, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Send, AlertTriangle, Loader2, MessageSquare } from 'lucide-react'
import { toast } from 'sonner'
import { sendTeamMessage, TeamMessage } from '@/app/actions/student-pbl-actions'

interface TeamChatProps {
    teamId: string
    initialMessages: TeamMessage[]
    currentUserId: string
}

export function TeamChat({ teamId, initialMessages, currentUserId }: TeamChatProps) {
    const [messages, setMessages] = useState<TeamMessage[]>(initialMessages)
    const [newMessage, setNewMessage] = useState('')
    const [isSending, setIsSending] = useState(false)
    const scrollRef = useRef<HTMLDivElement>(null)

    // Auto-scroll to bottom on new messages
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight
        }
    }, [messages])

    async function handleSend(isReport: boolean = false) {
        if (!newMessage.trim()) return

        setIsSending(true)
        const result = await sendTeamMessage(teamId, newMessage.trim(), isReport)

        if (result.success) {
            // Optimistically add message
            setMessages(prev => [...prev, {
                id: Date.now().toString(),
                sender_id: currentUserId,
                sender_name: 'You',
                content: newMessage.trim(),
                is_report: isReport,
                created_at: new Date().toISOString()
            }])
            setNewMessage('')
            if (isReport) {
                toast.success('Report sent to teacher!')
            }
        } else {
            toast.error('Failed to send message')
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
        <Card className="h-[500px] flex flex-col">
            <CardHeader className="border-b py-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                            <MessageSquare className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                            <CardTitle className="text-base">Team Chat</CardTitle>
                            <p className="text-xs text-gray-500">{messages.length} messages</p>
                        </div>
                    </div>
                </div>
            </CardHeader>

            {/* Messages Area */}
            <CardContent className="flex-1 p-0 overflow-hidden">
                <ScrollArea className="h-full p-4" ref={scrollRef}>
                    {messages.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-center py-12">
                            <MessageSquare className="w-12 h-12 text-gray-300 mb-4" />
                            <p className="text-gray-500">No messages yet.</p>
                            <p className="text-sm text-gray-400">Start the conversation!</p>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {groupedMessages.map((group, i) => (
                                <div key={i}>
                                    <div className="flex items-center gap-2 mb-4">
                                        <div className="h-px flex-1 bg-gray-200" />
                                        <span className="text-xs text-gray-400 font-medium">{group.date}</span>
                                        <div className="h-px flex-1 bg-gray-200" />
                                    </div>
                                    <div className="space-y-3">
                                        {group.messages.map(msg => {
                                            const isOwn = msg.sender_id === currentUserId
                                            return (
                                                <div
                                                    key={msg.id}
                                                    className={`flex gap-3 ${isOwn ? 'flex-row-reverse' : ''}`}
                                                >
                                                    <Avatar className="w-8 h-8 shrink-0">
                                                        <AvatarFallback className={`text-xs ${isOwn ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'}`}>
                                                            {msg.sender_name.charAt(0).toUpperCase()}
                                                        </AvatarFallback>
                                                    </Avatar>
                                                    <div className={`max-w-[70%] ${isOwn ? 'text-right' : ''}`}>
                                                        <div className="flex items-center gap-2 mb-1">
                                                            <span className={`text-xs font-medium ${isOwn ? 'text-blue-600' : 'text-gray-700'}`}>
                                                                {isOwn ? 'You' : msg.sender_name}
                                                            </span>
                                                            <span className="text-[10px] text-gray-400">{formatTime(msg.created_at)}</span>
                                                            {msg.is_report && (
                                                                <Badge variant="destructive" className="text-[9px] px-1.5 py-0 gap-0.5">
                                                                    <AlertTriangle className="w-2.5 h-2.5" />
                                                                    Report
                                                                </Badge>
                                                            )}
                                                        </div>
                                                        <div className={`
                                                            inline-block p-3 rounded-xl text-sm
                                                            ${isOwn
                                                                ? 'bg-blue-600 text-white rounded-br-sm'
                                                                : 'bg-gray-100 text-gray-900 rounded-bl-sm'}
                                                            ${msg.is_report ? 'border-2 border-red-200' : ''}
                                                        `}>
                                                            {msg.content}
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
            <div className="p-4 border-t bg-gray-50">
                <div className="flex gap-2">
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
                        className="flex-1"
                    />
                    <Button
                        onClick={() => handleSend(false)}
                        disabled={isSending || !newMessage.trim()}
                        className="bg-blue-600 hover:bg-blue-700"
                    >
                        {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                    </Button>
                    <Button
                        variant="outline"
                        onClick={() => handleSend(true)}
                        disabled={isSending || !newMessage.trim()}
                        className="gap-1.5 text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700"
                        title="Send as a report to teacher"
                    >
                        <AlertTriangle className="w-4 h-4" />
                        Report
                    </Button>
                </div>
                <p className="text-[10px] text-gray-400 mt-2 text-center">
                    Use "Report" to flag important issues for your teacher
                </p>
            </div>
        </Card>
    )
}
