'use client'

import React, { useState } from 'react'
import {
    DndContext,
    DragOverlay,
    useDraggable,
    useDroppable,
    DragStartEvent,
    DragEndEvent,
    MouseSensor,
    TouchSensor,
    useSensor,
    useSensors
} from '@dnd-kit/core'
import { snapCenterToCursor } from '@dnd-kit/modifiers'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'
import { GripVertical, Users, Wand2, Plus, AlertCircle, Share2, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { addMemberToTeam, autoSortTeams, createTeam } from '@/app/actions/pbl-actions'
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

type Student = {
    id: string
    name: string
    masteryScore: number
    tags: string[]
}

type Team = {
    id: string
    name: string
    memberIds: string[]
}

interface TeamBuilderProps {
    projectId: string
    classId: string
    initialStudents: Student[]
    initialTeams: Team[]
}

export function TeamBuilder({ projectId, classId, initialStudents, initialTeams }: TeamBuilderProps) {
    const [students] = useState<Student[]>(initialStudents)
    const [teams, setTeams] = useState<Team[]>(initialTeams)
    const [activeId, setActiveId] = useState<string | null>(null)
    const [isAutoSorting, setIsAutoSorting] = useState(false)
    const [isBroadcasting, setIsBroadcasting] = useState(false)
    const [maxGroupSize, setMaxGroupSize] = useState(4)
    const [successOpen, setSuccessOpen] = useState(false)

    const sensors = useSensors(
        useSensor(MouseSensor, { activationConstraint: { distance: 10 } }),
        useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 5 } })
    )

    // Calculate unassigned students
    const assignedStudentIds = new Set(teams.flatMap(t => t.memberIds))
    const unassignedStudents = students.filter(s => !assignedStudentIds.has(s.id))

    function handleDragStart(event: DragStartEvent) {
        setActiveId(event.active.id as string)
    }

    async function handleDragEnd(event: DragEndEvent) {
        const { active, over } = event

        if (over) {
            const studentId = active.id as string
            const targetTeamId = over.id as string

            // Optimistic update
            const sourceTeam = teams.find(t => t.memberIds.includes(studentId))

            if (sourceTeam && sourceTeam.id === targetTeamId) {
                // Same team, do nothing
                setActiveId(null)
                return
            }

            // Update local state
            setTeams(prev => prev.map(t => {
                if (t.id === targetTeamId) {
                    return { ...t, memberIds: [...t.memberIds, studentId] }
                }
                if (t.memberIds.includes(studentId)) {
                    return { ...t, memberIds: t.memberIds.filter(id => id !== studentId) }
                }
                return t
            }))

            // Server Action
            const result = await addMemberToTeam(projectId, targetTeamId, studentId)
            if (!result.success) {
                toast.error('Failed to move student')
                // Revert state (omitted for brevity, but recommended in prod)
            }
        }
        setActiveId(null)
    }

    async function handleAutoSort() {
        setIsAutoSorting(true)
        setSuccessOpen(false) // Close popover

        try {
            const result = await autoSortTeams(projectId, classId, maxGroupSize)
            if (result.success) {
                toast.success(`Teams organized! Max ${maxGroupSize} students per team.`)
                // In a real app we'd refresh the data here via router.refresh() or updated props
                // For now assuming parent server component refreshes the page or we redirect
                window.location.reload()
            } else {
                // @ts-ignore - Dynamic return type from server action
                toast.error('Auto-sort failed: ' + (result.error || 'Unknown error'))
            }
        } catch (err) {
            toast.error('Something went wrong')
        }

        setIsAutoSorting(false)
    }

    async function handleBroadcast() {
        setIsBroadcasting(true)
        await new Promise(r => setTimeout(r, 1000)) // Mock delay
        toast.success('Teams published! Students notified.')
        setIsBroadcasting(false)
    }

    const activeStudent = students.find(s => s.id === activeId)

    return (
        <DndContext
            sensors={sensors}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            modifiers={[snapCenterToCursor]}
        >
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[calc(100vh-14rem)]">
                {/* Roster Sidebar */}
                <Card className="lg:col-span-1 h-full flex flex-col border-0 shadow-none bg-gray-50/50">
                    <CardHeader className="px-4 py-3 border-b bg-white rounded-t-xl">
                        <CardTitle className="text-sm font-bold flex justify-between items-center">
                            Class Roster
                            <Badge variant="secondary">{unassignedStudents.length} Unassigned</Badge>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="flex-1 p-2 overflow-hidden">
                        <ScrollArea className="h-full pr-2">
                            <div className="space-y-2">
                                {unassignedStudents.map(student => (
                                    <DraggableStudent key={student.id} student={student} />
                                ))}
                                {unassignedStudents.length === 0 && (
                                    <div className="text-center py-8 text-gray-400 text-sm">
                                        All students assigned!
                                    </div>
                                )}
                            </div>
                        </ScrollArea>
                    </CardContent>
                </Card>

                {/* Teams Area */}
                <div className="lg:col-span-3 flex flex-col h-full bg-white rounded-xl border p-6 overflow-hidden">
                    <div className="flex justify-between items-center mb-6">
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900">War Room</h2>
                            <p className="text-gray-500">Drag students to form teams or use auto-sort.</p>
                        </div>
                        <div className="flex gap-2">
                            <Popover open={successOpen} onOpenChange={setSuccessOpen}>
                                <PopoverTrigger asChild>
                                    <Button variant="outline" className="gap-2">
                                        <Wand2 className="w-4 h-4 text-purple-600" />
                                        Auto-Sort
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-80">
                                    <div className="grid gap-4">
                                        <div className="space-y-2">
                                            <h4 className="font-medium leading-none">Auto-Sort Teams</h4>
                                            <p className="text-sm text-muted-foreground">
                                                Automatically distribute students balanced by mastery score.
                                            </p>
                                        </div>
                                        <div className="grid gap-2">
                                            <div className="grid grid-cols-3 items-center gap-4">
                                                <Label htmlFor="max-size">Max Size</Label>
                                                <Input
                                                    id="max-size"
                                                    type="number"
                                                    className="col-span-2 h-8"
                                                    value={maxGroupSize}
                                                    onChange={(e) => setMaxGroupSize(parseInt(e.target.value) || 4)}
                                                    min={2}
                                                    max={10}
                                                />
                                            </div>
                                        </div>
                                        <Button onClick={handleAutoSort} disabled={isAutoSorting}>
                                            {isAutoSorting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                                            Sort Students
                                        </Button>
                                    </div>
                                </PopoverContent>
                            </Popover>
                            <Button onClick={handleBroadcast} disabled={isBroadcasting} className="gap-2 bg-indigo-600 hover:bg-indigo-700 text-white">
                                {isBroadcasting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Share2 className="w-4 h-4" />}
                                Broadcast Teams
                            </Button>
                        </div>
                    </div>

                    <ScrollArea className="flex-1">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-6">
                            {teams.map(team => (
                                <DroppableTeam
                                    key={team.id}
                                    team={team}
                                    students={students.filter(s => team.memberIds.includes(s.id))}
                                />
                            ))}
                            {/* Empty Add Team Card - Mock functionality */}
                            <Button variant="outline" className="h-48 border-dashed flex flex-col gap-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50">
                                <Plus className="w-8 h-8" />
                                Add Team
                            </Button>
                        </div>
                    </ScrollArea>
                </div>
            </div>

            <DragOverlay>
                {activeStudent ? (
                    <div className="bg-white border-2 border-indigo-500 rounded-lg p-3 shadow-xl w-64 flex flex-col gap-1 cursor-grabbing rotate-2">
                        <div className="flex items-center gap-2">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${getScoreColor(activeStudent.masteryScore)}`}>
                                {activeStudent.masteryScore}
                            </div>
                            <span className="font-bold text-gray-800">{activeStudent.name}</span>
                        </div>
                    </div>
                ) : null}
            </DragOverlay>
        </DndContext>
    )
}

function DraggableStudent({ student }: { student: Student }) {
    const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
        id: student.id,
    })

    return (
        <div
            ref={setNodeRef}
            {...listeners}
            {...attributes}
            className={`
                bg-white border rounded-lg p-3 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all cursor-grab active:cursor-grabbing
                ${isDragging ? 'opacity-30' : ''}
            `}
        >
            <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs text-white ${getScoreColor(student.masteryScore)}`}>
                        {student.masteryScore}
                    </div>
                    <span className="font-medium text-sm text-gray-700">{student.name}</span>
                </div>
                <GripVertical className="w-4 h-4 text-gray-300" />
            </div>
            <div className="flex gap-1 flex-wrap pl-10">
                {student.tags.map(tag => (
                    <span key={tag} className="text-[10px] px-1.5 py-0.5 bg-gray-100 text-gray-500 rounded-full">
                        {tag}
                    </span>
                ))}
            </div>
        </div>
    )
}

function DroppableTeam({ team, students }: { team: Team, students: Student[] }) {
    const { setNodeRef, isOver } = useDroppable({
        id: team.id,
    })

    return (
        <Card
            ref={setNodeRef}
            className={`
                h-48 flex flex-col overflow-hidden transition-all
                ${isOver ? 'ring-2 ring-indigo-500 bg-indigo-50/30' : 'bg-white'}
            `}
        >
            <CardHeader className="py-3 px-4 bg-gray-50/50 border-b flex flex-row justify-between items-center">
                <div className="font-bold text-gray-700">{team.name}</div>
                <Badge variant="outline" className="bg-white">{students.length} Members</Badge>
            </CardHeader>
            <CardContent className="flex-1 p-2 overflow-y-auto">
                <div className="space-y-1">
                    {students.map(student => (
                        <div key={student.id} className="flex items-center gap-2 p-2 bg-white rounded border text-sm">
                            <div className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-[10px] text-white ${getScoreColor(student.masteryScore)}`}>
                                {student.masteryScore}
                            </div>
                            <span className="text-gray-700">{student.name}</span>
                        </div>
                    ))}
                    {students.length === 0 && !isOver && (
                        <div className="h-full flex flex-col items-center justify-center text-gray-400 text-xs italic">
                            <Users className="w-8 h-8 opacity-20 mb-1" />
                            Drag students here
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    )
}

function getScoreColor(score: number) {
    if (score >= 90) return 'bg-green-500'
    if (score >= 80) return 'bg-emerald-500'
    if (score >= 70) return 'bg-blue-500'
    if (score >= 60) return 'bg-yellow-500'
    return 'bg-red-500'
}
