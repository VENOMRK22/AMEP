'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { AlertCircle, Bell, CheckCircle, Clock, FileText, MessageSquare } from 'lucide-react'
import { TeamStatus, nudgeStudent } from '@/app/actions/pbl-actions'
import { toast } from 'sonner'

export function CommandCenter({ initialData }: { initialData: TeamStatus[] }) {
    const [teams, setTeams] = useState(initialData)

    async function handleNudge(studentId: string, studentName: string) {
        toast.promise(nudgeStudent(studentId), {
            loading: 'Sending nudge...',
            success: `Nudged ${studentName}!`,
            error: 'Failed to send nudge'
        })
    }

    const columns = ['To Do', 'In Progress', 'Review', 'Done']

    return (
        <div className="h-[calc(100vh-14rem)] flex flex-col gap-6">
            <div className="grid grid-cols-4 gap-4 pb-2 border-b">
                {columns.map(col => (
                    <div key={col} className="font-semibold text-gray-500 uppercase text-xs tracking-wider pl-2">
                        {col}
                    </div>
                ))}
            </div>

            <ScrollArea className="flex-1">
                <div className="space-y-6 pb-6">
                    {teams.map((team) => (
                        <Card key={team.teamId} className="relative overflow-hidden border-l-4 border-l-indigo-500">
                            <div className="absolute top-0 right-0 p-2">
                                <Badge variant="outline" className="bg-gray-50 text-xs">
                                    {team.lastActivity}
                                </Badge>
                            </div>

                            <div className="grid grid-cols-12 gap-4 p-4 items-center">
                                {/* Team Info Column */}
                                <div className="col-span-12 md:col-span-2 flex flex-col gap-1 border-r pr-4">
                                    <h3 className="font-bold text-gray-900">{team.teamName}</h3>
                                    <p className="text-xs text-gray-500">{team.currentMilestone}</p>

                                    {/* Members Avatars with Slacker Detection */}
                                    <div className="flex -space-x-2 mt-2">
                                        <TooltipProvider>
                                            {team.members.map(member => (
                                                <Tooltip key={member.id}>
                                                    <TooltipTrigger>
                                                        <div className={`relative ${member.isSlacking ? 'z-10' : 'z-0'}`}>
                                                            <Avatar className={`w-8 h-8 border-2 ${member.isSlacking ? 'border-red-500 animate-pulse' : 'border-white'}`}>
                                                                <AvatarFallback className="bg-indigo-100 text-indigo-700 text-xs">
                                                                    {member.name.charAt(0)}
                                                                </AvatarFallback>
                                                            </Avatar>
                                                            {member.isSlacking && (
                                                                <div
                                                                    className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-0.5 cursor-pointer hover:bg-red-600 transition-colors"
                                                                    onClick={(e) => {
                                                                        e.stopPropagation()
                                                                        handleNudge(member.id, member.name)
                                                                    }}
                                                                >
                                                                    <Bell className="w-2.5 h-2.5" />
                                                                </div>
                                                            )}
                                                        </div>
                                                    </TooltipTrigger>
                                                    <TooltipContent>
                                                        <p>{member.name}</p>
                                                        {member.isSlacking && <p className="text-xs text-red-400">Inactive for 3+ days!</p>}
                                                    </TooltipContent>
                                                </Tooltip>
                                            ))}
                                        </TooltipProvider>
                                    </div>
                                </div>

                                {/* Kanban Columns (Swimlane) */}
                                <div className="col-span-12 md:col-span-10 grid grid-cols-4 gap-4 h-full min-h-[80px]">
                                    {columns.map(col => {
                                        const isActive = team.status === col
                                        return (
                                            <div
                                                key={col}
                                                className={`
                                                    rounded-lg border-2 border-dashed flex items-center justify-center p-2 transition-all
                                                    ${isActive
                                                        ? 'border-indigo-200 bg-indigo-50/50'
                                                        : 'border-gray-100 bg-gray-50/30 opacity-50'}
                                                `}
                                            >
                                                {isActive && (
                                                    <div className="w-full bg-white rounded shadow-sm border p-3 flex flex-col gap-2">
                                                        <div className="flex justify-between items-start">
                                                            <span className="text-sm font-medium text-gray-900 line-clamp-2">
                                                                {team.currentMilestone}
                                                            </span>
                                                            <StatusIcon status={col} />
                                                        </div>
                                                        {col === 'Review' && (
                                                            <Button size="sm" variant="secondary" className="w-full text-xs h-7">
                                                                Review Work
                                                            </Button>
                                                        )}
                                                        {col === 'Done' && (
                                                            <div className="flex gap-2 text-xs text-gray-500">
                                                                <FileText className="w-3 h-3" />
                                                                <span>1 File</span>
                                                                <MessageSquare className="w-3 h-3" />
                                                                <span>2 Comments</span>
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        )
                                    })}
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>
            </ScrollArea>
        </div>
    )
}

function StatusIcon({ status }: { status: string }) {
    switch (status) {
        case 'To Do': return <Clock className="w-4 h-4 text-gray-400" />
        case 'In Progress': return <Clock className="w-4 h-4 text-blue-500" />
        case 'Review': return <AlertCircle className="w-4 h-4 text-amber-500" />
        case 'Done': return <CheckCircle className="w-4 h-4 text-green-500" />
        default: return null
    }
}
