
'use client'

import React, { useState, useEffect } from 'react'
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
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Loader2, Plus, Clock, GripVertical, Save, Trash2 } from 'lucide-react'
import { TimetableEntry, updateTimetable } from '@/app/actions/timetable-actions'
import { toast } from 'sonner'

// Days and Periods configuration
const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
const PERIODS = 8

// Helper to generate grid IDs
const getSlotId = (day: string, period: number) => `${day}-${period}`

interface TimetableBuilderProps {
    classId: string
    initialTimetable: TimetableEntry[]
    availableSubjects: { id: string, name: string }[]
    readOnly?: boolean
}

export function TimetableBuilder({ classId, initialTimetable, availableSubjects, readOnly = false }: TimetableBuilderProps) {
    const [timetable, setTimetable] = useState<TimetableEntry[]>(initialTimetable)
    const [activeId, setActiveId] = useState<string | null>(null)
    const [saving, setSaving] = useState(false)
    const [selectedSlot, setSelectedSlot] = useState<{ day: string, period: number, entry?: TimetableEntry } | null>(null)
    const [isTimeDialogOpen, setIsTimeDialogOpen] = useState(false)

    // Form state for time editing
    const [startTime, setStartTime] = useState('')
    const [endTime, setEndTime] = useState('')

    const sensors = useSensors(
        useSensor(MouseSensor, { activationConstraint: { distance: 10 } }),
        useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 5 } })
    )

    // Parse initial timetable into a map for easy lookup
    // Actually we just use filter on the array for rendering

    function handleDragStart(event: DragStartEvent) {
        if (readOnly) return
        setActiveId(event.active.id as string)
    }

    function handleDragEnd(event: DragEndEvent) {
        if (readOnly) return
        const { active, over } = event

        if (over) {
            // Check if dropped on a grid slot
            const [day, periodStr] = (over.id as string).split('-')
            const period = parseInt(periodStr)

            if (day && !isNaN(period)) {
                // Determine source: sidebar subject or existing timetable slot?
                const isSidebarSource = active.data.current?.type === 'subject'

                // If it's a new subject from sidebar
                if (isSidebarSource) {
                    const subjectName = active.data.current?.name

                    // Create new entry
                    const newEntry: TimetableEntry = {
                        class_id: classId,
                        day,
                        period,
                        subject: subjectName,
                        start_time: '09:00', // Default, user can edit
                        end_time: '10:00'
                    }

                    // Remove any existing entry in this slot
                    const cleanedTimetable = timetable.filter(t => !(t.day === day && t.period === period))
                    setTimetable([...cleanedTimetable, newEntry])
                }
                // If dragging an existing slot (reordering) - optional feature
                // For now let's just support sidebar -> grid
            }
        }

        setActiveId(null)
    }

    // Edit Time Slot
    function handleSlotClick(day: string, period: number) {
        if (readOnly) return
        const entry = timetable.find(t => t.day === day && t.period === period)
        if (entry) {
            setSelectedSlot({ day, period, entry })
            setStartTime(entry.start_time || '')
            setEndTime(entry.end_time || '')
            setIsTimeDialogOpen(true)
        }
    }

    function handleSaveTime() {
        if (selectedSlot) {
            setTimetable(prev => prev.map(t => {
                if (t.day === selectedSlot.day && t.period === selectedSlot.period) {
                    return { ...t, start_time: startTime, end_time: endTime }
                }
                return t
            }))
            setIsTimeDialogOpen(false)
        }
    }

    function handleDeleteSlot() {
        if (selectedSlot) {
            setTimetable(prev => prev.filter(t => !(t.day === selectedSlot.day && t.period === selectedSlot.period)))
            setIsTimeDialogOpen(false)
        }
    }

    async function handleSaveTimetable() {
        if (readOnly) return
        setSaving(true)
        const result = await updateTimetable(timetable, classId)
        setSaving(false)

        if (result.success) {
            toast.success('Timetable saved successfully')
        } else {
            toast.error('Failed to save timetable')
        }
    }

    return (
        <DndContext
            sensors={sensors}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            modifiers={[snapCenterToCursor]}
        >
            <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-10rem)]">
                {/* Available Subjects Sidebar */}
                {!readOnly && (
                    <Card className="w-full lg:w-64 flex-shrink-0 bg-white shadow-sm border-0">
                        <CardHeader>
                            <CardTitle className="text-lg">Subjects</CardTitle>
                        </CardHeader>
                        <CardContent className="h-full">
                            <ScrollArea className="h-[500px] pr-4">
                                <div className="space-y-3">
                                    {availableSubjects.map((sub) => (
                                        <DraggableSubject key={sub.id} id={sub.id} name={sub.name} />
                                    ))}
                                </div>
                            </ScrollArea>
                        </CardContent>
                    </Card>
                )}

                {/* Timetable Grid */}
                <div className="flex-1 overflow-auto bg-white rounded-xl shadow-sm p-6 border">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-2xl font-bold text-gray-800">Class Timetable</h2>
                        {!readOnly && (
                            <Button onClick={handleSaveTimetable} disabled={saving} className="gap-2">
                                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                                Save Changes
                            </Button>
                        )}
                    </div>

                    <div className="grid grid-cols-[60px_repeat(6,1fr)] gap-2 h-full">
                        {/* Header Row: Days */}
                        <div className="font-bold text-gray-400 uppercase text-[10px] tracking-wider self-end pb-1 text-center">Period</div>
                        {DAYS.map((day) => (
                            <div key={day} className="text-center pb-1 font-bold text-gray-600 uppercase text-xs tracking-wide">
                                {day.slice(0, 3)}
                            </div>
                        ))}

                        {/* Rows: Periods */}
                        {Array.from({ length: PERIODS }).map((_, i) => {
                            const period = i + 1
                            return (
                                <React.Fragment key={`period-${period}`}>
                                    {/* Period Label */}
                                    <div className="font-semibold text-gray-500 text-xs flex items-center justify-center bg-gray-50/50 rounded-lg">
                                        P{period}
                                    </div>

                                    {/* Day Slots for this Period */}
                                    {DAYS.map((day) => {
                                        const entry = timetable.find(t => t.day === day && t.period === period)
                                        return (
                                            <DroppableSlot
                                                key={`${day}-${period}`}
                                                id={`${day}-${period}`}
                                                entry={entry}
                                                onClick={() => entry && handleSlotClick(day, period)}
                                                readOnly={readOnly}
                                            />
                                        )
                                    })}
                                </React.Fragment>
                            )
                        })}
                    </div>
                </div>
            </div>

            {/* Drag Overlay */}
            <DragOverlay>
                {activeId ? (
                    <div className="px-4 py-3 bg-indigo-600 text-white rounded-lg shadow-xl font-medium flex items-center gap-2 w-48 scale-105 cursor-grabbing opacity-90">
                        <GripVertical className="w-5 h-5 text-white/50" />
                        {/* Lookup name from ID or use saved state logic */}
                        Subject
                    </div>
                ) : null}
            </DragOverlay>

            {/* Edit Time Dialog */}
            <Dialog open={isTimeDialogOpen} onOpenChange={setIsTimeDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Edit Slot Details</DialogTitle>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Start Time</Label>
                                <Input
                                    type="time"
                                    value={startTime}
                                    onChange={(e) => setStartTime(e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>End Time</Label>
                                <Input
                                    type="time"
                                    value={endTime}
                                    onChange={(e) => setEndTime(e.target.value)}
                                />
                            </div>
                        </div>
                    </div>
                    <DialogFooter className="flex justify-between sm:justify-between">
                        <Button variant="destructive" onClick={handleDeleteSlot}>
                            <Trash2 className="w-4 h-4 mr-2" />
                            Remove
                        </Button>
                        <Button onClick={handleSaveTime}>Save Changes</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

        </DndContext>
    )
}

function DraggableSubject({ id, name }: { id: string, name: string }) {
    const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
        id: `subject-${id}`,
        data: { type: 'subject', name }
    })

    return (
        <div
            ref={setNodeRef}
            {...listeners}
            {...attributes}
            className={`
                px-4 py-3 bg-white border border-gray-200 rounded-lg shadow-sm 
                hover:border-indigo-300 hover:shadow-md transition-all cursor-grab active:cursor-grabbing
                flex items-center gap-3 group
                ${isDragging ? 'opacity-50 ring-2 ring-indigo-500' : ''}
            `}
        >
            <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                <GripVertical className="w-4 h-4" />
            </div>
            <span className="font-medium text-gray-700">{name}</span>
        </div>
    )
}

function DroppableSlot({ id, entry, onClick, readOnly }: { id: string, entry?: TimetableEntry, onClick?: () => void, readOnly?: boolean }) {
    const { setNodeRef, isOver } = useDroppable({
        id,
        disabled: readOnly
    })

    return (
        <div
            ref={setNodeRef}
            onClick={onClick}
            className={`
                h-16 rounded-lg border transition-all flex flex-col items-center justify-center p-1 text-center gap-0.5
                ${!readOnly && isOver ? 'border-indigo-500 bg-indigo-50 ring-1 ring-indigo-200' : 'border-dashed border-gray-200 bg-gray-50/30'}
                ${entry ? 'border-solid border-indigo-200 bg-indigo-50/40' : ''}
                ${!readOnly && entry ? 'cursor-pointer hover:bg-indigo-100 hover:border-indigo-300' : ''}
                ${readOnly ? 'cursor-default' : ''}
            `}
        >
            {entry ? (
                <>
                    <span className="font-semibold text-indigo-900 text-xs line-clamp-1 w-full leading-tight">{entry.subject}</span>
                    {(entry.start_time || entry.end_time) && (
                        <div className="hidden xl:flex items-center gap-0.5 text-[9px] text-indigo-600 bg-indigo-100/50 px-1 py-0 rounded-sm">
                            {entry.start_time}-{entry.end_time}
                        </div>
                    )}
                </>
            ) : (
                !readOnly && <Plus className={`w-3 h-3 ${isOver ? 'text-indigo-400' : 'text-gray-300'}`} />
            )}
        </div>
    )
}
