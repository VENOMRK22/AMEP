'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Check, ChevronRight, TrendingDown, TrendingUp, Save, Loader2 } from 'lucide-react'
import { TeamGradeData, saveTeamGrade } from '@/app/actions/pbl-actions'
import { toast } from 'sonner'
import { Progress } from '@/components/ui/progress'

export function Grader({ initialData, projectId }: { initialData: TeamGradeData[], projectId: string }) {
    const [selectedTeamId, setSelectedTeamId] = useState<string | null>(initialData[0]?.teamId || null)

    return (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[calc(100vh-14rem)]">
            {/* Team Selector Sidebar */}
            <Card className="lg:col-span-1 border-0 shadow-none bg-gray-50/50">
                <CardHeader className="px-4 py-3 border-b bg-white rounded-t-xl">
                    <CardTitle className="text-sm font-bold">Teams</CardTitle>
                </CardHeader>
                <CardContent className="p-2">
                    <ScrollArea className="h-full">
                        <div className="space-y-1">
                            {initialData.map(team => (
                                <button
                                    key={team.teamId}
                                    onClick={() => setSelectedTeamId(team.teamId)}
                                    className={`
                                        w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors flex justify-between items-center
                                        ${selectedTeamId === team.teamId
                                            ? 'bg-indigo-600 text-white'
                                            : 'text-gray-600 hover:bg-gray-100'}
                                    `}
                                >
                                    {team.teamName}
                                    <ChevronRight className={`w-4 h-4 ${selectedTeamId === team.teamId ? 'text-indigo-200' : 'text-gray-300'}`} />
                                </button>
                            ))}
                        </div>
                    </ScrollArea>
                </CardContent>
            </Card>

            {/* Grading Area */}
            <div className="lg:col-span-3">
                {selectedTeamId ? (
                    <TeamGrader
                        key={selectedTeamId} // Reset state when team changes
                        projectId={projectId}
                        team={initialData.find(t => t.teamId === selectedTeamId)!}
                    />
                ) : (
                    <div className="h-full flex items-center justify-center text-gray-400">
                        Select a team to grade
                    </div>
                )}
            </div>
        </div>
    )
}

function TeamGrader({ projectId, team }: { projectId: string, team: TeamGradeData }) {
    const [scores, setScores] = useState(team.rubricScores)
    const [saving, setSaving] = useState(false)

    async function handleSave() {
        setSaving(true)
        const result = await saveTeamGrade(projectId, team.teamId, scores)
        if (result.success) {
            toast.success('Grades saved!')
        } else {
            toast.error('Failed to save grades')
        }
        setSaving(false)
    }

    const totalScore = Math.round(((scores.research + scores.presentation + scores.teamwork) / 15) * 100)

    return (
        <Card className="h-full flex flex-col border-0 shadow-sm">
            <CardHeader className="border-b pb-4">
                <div className="flex justify-between items-center">
                    <div>
                        <CardTitle className="text-xl">{team.teamName}</CardTitle>
                        <CardDescription>Assess team performance and review peer contributions.</CardDescription>
                    </div>
                    <div className="text-right">
                        <div className="text-2xl font-bold text-indigo-600">{totalScore}%</div>
                        <div className="text-xs text-gray-500">Overall Grade</div>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto p-6 space-y-8">

                {/* Rubric Sliders */}
                <div className="space-y-6">
                    <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                        <span className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs">1</span>
                        Team Rubric
                    </h3>

                    <div className="space-y-6 pl-8">
                        <RubricSlider
                            label="Research Depth"
                            value={scores.research}
                            onChange={(v) => setScores(p => ({ ...p, research: v }))}
                        />
                        <RubricSlider
                            label="Prototyping & Innovation"
                            value={scores.presentation}
                            onChange={(v) => setScores(p => ({ ...p, presentation: v }))}
                        />
                        <RubricSlider
                            label="Communication & Teamwork"
                            value={scores.teamwork}
                            onChange={(v) => setScores(p => ({ ...p, teamwork: v }))}
                        />
                    </div>
                </div>

                <div className="border-t border-gray-100 my-4" />

                {/* Peer Review Reveal */}
                <div className="space-y-6">
                    <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                        <span className="w-6 h-6 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center text-xs">2</span>
                        Peer Review Insights (The "Secret Weapon")
                    </h3>

                    <div className="grid gap-4 pl-8">
                        {team.members.map(member => (
                            <div key={member.id} className="bg-gray-50 rounded-lg p-4 flex items-center justify-between border">
                                <div className="space-y-1 flex-1">
                                    <div className="flex justify-between mb-1">
                                        <span className="font-medium text-sm text-gray-900">{member.name}</span>
                                        <span className="text-xs text-gray-500">Collab Score: {member.collaborationScore}%</span>
                                    </div>
                                    <Progress value={member.collaborationScore} className="h-2" />
                                </div>

                                <div className="ml-6 flex items-center gap-4">
                                    {member.peerReviewDelta !== 0 && (
                                        <Badge variant={member.peerReviewDelta > 0 ? 'default' : 'destructive'} className="gap-1">
                                            {member.peerReviewDelta > 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                                            {member.peerReviewDelta > 0 ? '+' : ''}{member.peerReviewDelta}%
                                        </Badge>
                                    )}
                                    {member.peerReviewDelta === 0 && (
                                        <Badge variant="secondary" className="text-gray-400">--</Badge>
                                    )}
                                </div>
                            </div>
                        ))}
                        <p className="text-xs text-gray-500 italic mt-2">
                            * Suggestions based on peer reviews. Accept adjustments to impact final student grades.
                        </p>
                    </div>
                </div>

            </CardContent>
            <div className="p-4 border-t bg-gray-50 rounded-b-xl flex justify-end">
                <Button onClick={handleSave} disabled={saving} className="gap-2 bg-indigo-600 hover:bg-indigo-700 text-white">
                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    Save Final Grades
                </Button>
            </div>
        </Card>
    )
}

function RubricSlider({ label, value, onChange }: { label: string, value: number, onChange: (v: number) => void }) {
    return (
        <div className="space-y-3">
            <div className="flex justify-between text-sm">
                <span className="text-gray-700 font-medium">{label}</span>
                <span className="font-bold text-indigo-600">{value}/5</span>
            </div>
            <Slider
                value={[value]}
                onValueChange={(vals) => onChange(vals[0])}
                max={5}
                step={1}
                className="w-full"
            />
            <div className="flex justify-between text-xs text-gray-400 px-1">
                <span>Poor</span>
                <span>Average</span>
                <span>Excellent</span>
            </div>
        </div>
    )
}
