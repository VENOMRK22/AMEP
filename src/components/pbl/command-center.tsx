'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { AlertCircle, CheckCircle, Clock, ArrowRight, Activity, Users } from 'lucide-react'
import { Progress } from '@/components/ui/progress'
import { MonitorTeamSummary, TaskHistoryItem, getTeamTaskHistory } from '@/app/actions/monitor-actions'
import { toast } from 'sonner'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { Send, MessageSquare } from 'lucide-react'
import { sendTeamSuggestion } from '@/app/actions/monitor-actions'

export function CommandCenter({ initialData }: { initialData: MonitorTeamSummary[] }) {
    const [teams] = useState<MonitorTeamSummary[]>(initialData)
    const [selectedTeam, setSelectedTeam] = useState<MonitorTeamSummary | null>(null)
    const [history, setHistory] = useState<TaskHistoryItem[]>([])
    const [loadingHistory, setLoadingHistory] = useState(false)
    const [suggestion, setSuggestion] = useState('')
    const [sending, setSending] = useState(false)

    async function handleTeamClick(team: MonitorTeamSummary) {
        setSelectedTeam(team)
        setLoadingHistory(true)
        try {
            const data = await getTeamTaskHistory(team.id)
            setHistory(data)
        } catch (error) {
            toast.error('Failed to load history')
            console.error(error)
        } finally {
            setLoadingHistory(false)
        }
    }

    async function handleSendSuggestion() {
        if (!selectedTeam || !suggestion.trim()) return

        setSending(true)
        const result = await sendTeamSuggestion(selectedTeam.id, suggestion)
        setSending(false)

        if (result.success) {
            toast.success('Suggestion sent!')
            setSuggestion('')
        } else {
            toast.error('Failed to send suggestion')
        }
    }

    return (
        <div className="h-[calc(100vh-14rem)] flex flex-col gap-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {teams.map((team) => (
                    <Card
                        key={team.id}
                        className="cursor-pointer hover:shadow-md transition-all hover:border-indigo-200 group"
                        onClick={() => handleTeamClick(team)}
                    >
                        <CardHeader className="pb-3 flex flex-row items-center justify-between space-y-0">
                            <div>
                                <CardTitle className="text-lg font-bold text-gray-900 group-hover:text-indigo-600 transition-colors">
                                    {team.name}
                                </CardTitle>
                                <div className="flex items-center gap-2 mt-1.5 text-xs text-gray-500">
                                    <Clock className="w-3 h-3" />
                                    <span>Active {team.last_activity}</span>
                                </div>
                            </div>
                            {team.has_alert && (
                                <Badge variant="destructive" className="animate-pulse">
                                    Needs Attention
                                </Badge>
                            )}
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                <div>
                                    <div className="flex justify-between text-sm mb-1.5">
                                        <span className="text-gray-600 font-medium">Progress</span>
                                        <span className={`font-bold ${team.progress === 100 ? 'text-green-600' : 'text-indigo-600'
                                            }`}>{team.progress}%</span>
                                    </div>
                                    <Progress
                                        value={team.progress}
                                        className={`h-2 ${team.progress === 100 ? 'bg-green-100' : 'bg-indigo-50'}`}
                                    />
                                </div>
                                <div className="flex justify-between items-center text-sm">
                                    <div className="flex items-center gap-2 px-2 py-1 bg-gray-50 rounded-md border text-gray-600">
                                        <Users className="w-3.5 h-3.5" />
                                        <span>{team.member_count} Members</span>
                                    </div>

                                    <Badge variant="outline" className={`
                                        ${team.status === 'Done' ? 'bg-green-50 text-green-700 border-green-200' :
                                            team.status === 'In Progress' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                                                'bg-gray-50 text-gray-700 border-gray-200'}
                                    `}>
                                        {team.status}
                                    </Badge>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Team Detail Modal */}
            <Dialog open={!!selectedTeam} onOpenChange={(open) => !open && setSelectedTeam(null)}>
                <DialogContent className="max-w-2xl max-h-[80vh] flex flex-col">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-3 text-xl">
                            {selectedTeam?.name}
                            <Badge variant="secondary" className="font-normal text-sm">
                                Command Center
                            </Badge>
                        </DialogTitle>
                    </DialogHeader>

                    <Tabs defaultValue="history" className="flex-1 flex flex-col min-h-0">
                        <TabsList className="w-full grid grid-cols-2 mb-4">
                            <TabsTrigger value="history">History Log</TabsTrigger>
                            <TabsTrigger value="suggestions">Live Suggestions</TabsTrigger>
                        </TabsList>

                        <TabsContent value="history" className="flex-1 min-h-0 relative">
                            <ScrollArea className="h-[400px] pr-4">
                                {loadingHistory ? (
                                    <div className="py-12 flex flex-col items-center justify-center text-gray-400 gap-3">
                                        <Activity className="w-8 h-8 animate-spin" />
                                        <p>Loading activity history...</p>
                                    </div>
                                ) : history.length === 0 ? (
                                    <div className="py-12 text-center text-gray-400 bg-gray-50 rounded-lg border border-dashed">
                                        <Clock className="w-10 h-10 mx-auto mb-3 opacity-20" />
                                        <p>No activity recorded yet for this team.</p>
                                    </div>
                                ) : (
                                    <div className="relative border-l-2 border-gray-100 ml-4 space-y-8 my-4">
                                        {history.map((item, idx) => (
                                            <div key={item.id} className="relative pl-6 group">
                                                <div className="absolute -left-[9px] top-1.5 w-4 h-4 rounded-full border-2 border-white bg-indigo-500 shadow-sm z-10 group-hover:scale-110 transition-transform" />

                                                <div className="flex flex-col gap-1">
                                                    <div className="flex items-center gap-2 text-sm text-gray-500">
                                                        <span className="font-medium text-gray-900">
                                                            {item.changed_by_name}
                                                        </span>
                                                        <span>moved task</span>
                                                        <span className="font-medium text-gray-900 border px-1.5 rounded bg-gray-50 max-w-[200px] truncate" title={item.task_title}>
                                                            {item.task_title}
                                                        </span>
                                                    </div>

                                                    <div className="flex items-center gap-2 mt-1">
                                                        <Badge variant="outline" className="bg-gray-50 text-gray-500 font-normal">
                                                            {item.old_status || 'Start'}
                                                        </Badge>
                                                        <ArrowRight className="w-3 h-3 text-gray-300" />
                                                        <Badge className="bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border-indigo-200">
                                                            {item.new_status}
                                                        </Badge>
                                                    </div>

                                                    <span className="text-xs text-gray-400 mt-1" title={new Date(item.created_at).toLocaleString()}>
                                                        {item.created_at_formatted}
                                                    </span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </ScrollArea>
                        </TabsContent>

                        <TabsContent value="suggestions" className="flex-1 flex flex-col gap-4">
                            <div className="bg-amber-50 rounded-lg p-4 text-sm text-amber-800 border border-amber-100 flex items-start gap-3">
                                <MessageSquare className="w-5 h-5 mt-0.5 shrink-0" />
                                <p>
                                    Send live feedback to the students working on this project. They will see your suggestion instantly on their Kanban board.
                                </p>
                            </div>

                            <div className="flex-1">
                                <Textarea
                                    placeholder="Type your suggestion here... e.g., 'Consider researching more about renewable energy sources.'"
                                    className="h-full min-h-[150px] resize-none text-base p-4"
                                    value={suggestion}
                                    onChange={(e) => setSuggestion(e.target.value)}
                                />
                            </div>

                            <div className="flex justify-end">
                                <Button
                                    onClick={handleSendSuggestion}
                                    disabled={sending || !suggestion.trim()}
                                    className="bg-indigo-600 hover:bg-indigo-700 text-white gap-2"
                                >
                                    {sending ? 'Sending...' : (
                                        <>
                                            <Send className="w-4 h-4" />
                                            Send Suggestion
                                        </>
                                    )}
                                </Button>
                            </div>
                        </TabsContent>
                    </Tabs>
                </DialogContent>
            </Dialog>
        </div>
    )
}
