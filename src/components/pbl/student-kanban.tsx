'use client'

import React, { useState, useOptimistic, startTransition } from 'react'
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
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { GripVertical, Plus, Clock, AlertCircle, CheckCircle, Loader2, Circle } from 'lucide-react'
import { toast } from 'sonner'
import { updateTaskStatus, createTask, TeamTask } from '@/app/actions/student-pbl-actions'

const COLUMNS = [
    { id: 'todo', label: 'To Do', icon: Circle, color: 'text-gray-500' },
    { id: 'in_progress', label: 'In Progress', icon: Clock, color: 'text-blue-500' },
    { id: 'review', label: 'Review', icon: AlertCircle, color: 'text-amber-500' },
    { id: 'done', label: 'Done', icon: CheckCircle, color: 'text-green-500' }
] as const

type TeamMember = {
    id: string
    name: string
}

interface StudentKanbanProps {
    teamId: string
    initialTasks: TeamTask[]
    members: TeamMember[]
}

export function StudentKanban({ teamId, initialTasks, members }: StudentKanbanProps) {
    const [tasks, setTasks] = useState<TeamTask[]>(initialTasks)
    const [activeId, setActiveId] = useState<string | null>(null)
    const [isAddingTask, setIsAddingTask] = useState(false)
    const [newTaskTitle, setNewTaskTitle] = useState('')
    const [newTaskPriority, setNewTaskPriority] = useState('medium')
    const [dialogOpen, setDialogOpen] = useState(false)

    const sensors = useSensors(
        useSensor(MouseSensor, { activationConstraint: { distance: 10 } }),
        useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 5 } })
    )

    function handleDragStart(event: DragStartEvent) {
        setActiveId(event.active.id as string)
    }

    async function handleDragEnd(event: DragEndEvent) {
        const { active, over } = event

        if (over) {
            const taskId = active.id as string
            const newStatus = over.id as TeamTask['status']

            const task = tasks.find(t => t.id === taskId)
            if (!task || task.status === newStatus) {
                setActiveId(null)
                return
            }

            // Optimistic update
            setTasks(prev => prev.map(t =>
                t.id === taskId ? { ...t, status: newStatus } : t
            ))

            // Server update
            const result = await updateTaskStatus(taskId, newStatus)
            if (!result.success) {
                // Revert on failure
                setTasks(prev => prev.map(t =>
                    t.id === taskId ? { ...t, status: task.status } : t
                ))
                toast.error('Failed to move task')
            }
        }
        setActiveId(null)
    }

    async function handleAddTask() {
        if (!newTaskTitle.trim()) return

        setIsAddingTask(true)
        const result = await createTask(teamId, {
            title: newTaskTitle.trim(),
            priority: newTaskPriority
        })

        if (result.success && result.data) {
            setTasks(prev => [{
                id: result.data.id,
                title: result.data.title,
                description: result.data.description,
                status: 'todo',
                priority: result.data.priority,
                assigned_to: null,
                created_at: result.data.created_at
            }, ...prev])
            toast.success('Task created!')
            setNewTaskTitle('')
            setNewTaskPriority('medium')
            setDialogOpen(false)
        } else {
            toast.error('Failed to create task')
        }
        setIsAddingTask(false)
    }

    const activeTask = tasks.find(t => t.id === activeId)

    return (
        <DndContext
            sensors={sensors}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            modifiers={[snapCenterToCursor]}
        >
            <div className="space-y-4">
                {/* Add Task Button */}
                <div className="flex justify-end">
                    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                        <DialogTrigger asChild>
                            <Button className="gap-2 bg-blue-600 hover:bg-blue-700">
                                <Plus className="w-4 h-4" />
                                Add Task
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Create New Task</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4 pt-4">
                                <div>
                                    <label className="text-sm font-medium text-gray-700 mb-1.5 block">Task Title</label>
                                    <Input
                                        placeholder="What needs to be done?"
                                        value={newTaskTitle}
                                        onChange={(e) => setNewTaskTitle(e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-700 mb-1.5 block">Priority</label>
                                    <Select value={newTaskPriority} onValueChange={setNewTaskPriority}>
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="low">Low</SelectItem>
                                            <SelectItem value="medium">Medium</SelectItem>
                                            <SelectItem value="high">High</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <Button onClick={handleAddTask} disabled={isAddingTask || !newTaskTitle.trim()} className="w-full">
                                    {isAddingTask ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Create Task'}
                                </Button>
                            </div>
                        </DialogContent>
                    </Dialog>
                </div>

                {/* Kanban Board */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {COLUMNS.map(column => {
                        const columnTasks = tasks.filter(t => t.status === column.id)
                        return (
                            <KanbanColumn
                                key={column.id}
                                column={column}
                                tasks={columnTasks}
                            />
                        )
                    })}
                </div>
            </div>

            <DragOverlay>
                {activeTask ? (
                    <div className="bg-white border-2 border-blue-500 rounded-lg p-3 shadow-xl w-64 rotate-2">
                        <p className="font-medium text-gray-900">{activeTask.title}</p>
                    </div>
                ) : null}
            </DragOverlay>
        </DndContext>
    )
}

function KanbanColumn({ column, tasks }: { column: typeof COLUMNS[number], tasks: TeamTask[] }) {
    const { setNodeRef, isOver } = useDroppable({ id: column.id })
    const Icon = column.icon

    return (
        <div
            ref={setNodeRef}
            className={`
                bg-gray-50 rounded-xl p-4 min-h-[400px] transition-all
                ${isOver ? 'bg-blue-50 ring-2 ring-blue-300' : ''}
            `}
        >
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <Icon className={`w-4 h-4 ${column.color}`} />
                    <span className="font-semibold text-gray-700">{column.label}</span>
                </div>
                <Badge variant="secondary" className="text-xs">{tasks.length}</Badge>
            </div>

            <div className="space-y-3">
                {tasks.map(task => (
                    <DraggableTask key={task.id} task={task} />
                ))}
                {tasks.length === 0 && (
                    <div className="text-center py-8 text-gray-400 text-sm border-2 border-dashed rounded-lg">
                        Drop tasks here
                    </div>
                )}
            </div>
        </div>
    )
}

function DraggableTask({ task }: { task: TeamTask }) {
    const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
        id: task.id,
    })

    const priorityColors = {
        low: 'bg-gray-100 text-gray-600',
        medium: 'bg-blue-100 text-blue-600',
        high: 'bg-red-100 text-red-600'
    }

    return (
        <div
            ref={setNodeRef}
            {...listeners}
            {...attributes}
            className={`
                bg-white border rounded-lg p-3 shadow-sm hover:shadow-md transition-all cursor-grab active:cursor-grabbing
                ${isDragging ? 'opacity-30' : ''}
            `}
        >
            <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm text-gray-900 line-clamp-2">{task.title}</p>
                    {task.assigned_to_name && (
                        <p className="text-xs text-gray-500 mt-1">@{task.assigned_to_name}</p>
                    )}
                </div>
                <GripVertical className="w-4 h-4 text-gray-300 shrink-0" />
            </div>
            <div className="flex items-center gap-2 mt-2">
                <Badge variant="outline" className={`text-[10px] ${priorityColors[task.priority]}`}>
                    {task.priority}
                </Badge>
            </div>
        </div>
    )
}
