'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Sparkles, Library, PenTool, Loader2, CheckCircle, BookOpen, Search, ArrowLeft, Plus, Users, Target, Trash2, Clock, MoreHorizontal, Settings, GraduationCap } from 'lucide-react'
import { getClasses, createProject, getProjects, assignProjectToClass, getAssignedProjects, deleteProject } from '@/app/actions/pbl-actions'
import { Badge } from '@/components/ui/badge'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu'
import { generateProjectAI } from '@/app/actions/pbl-ai-actions'
import { getStandards, getSubjects, getLessons, ensureCurriculumSeeded } from '@/app/actions/curriculum-data'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function ProjectsPage() {
    const router = useRouter()
    const [view, setView] = useState<'hub' | 'ai' | 'library' | 'manual'>('hub')
    const [loading, setLoading] = useState(false)
    const [initializing, setInitializing] = useState(true)

    // Data
    const [standards, setStandards] = useState<{ id: number, name: string }[]>([])
    const [subjects, setSubjects] = useState<{ id: number, name: string }[]>([])
    const [lessons, setLessons] = useState<{ id: number, name: string }[]>([])
    const [classes, setClasses] = useState<any[]>([])

    // Data for Library
    const [libraryProjects, setLibraryProjects] = useState<any[]>([])
    const [assignedProjects, setAssignedProjects] = useState<any[]>([])
    const [searchQuery, setSearchQuery] = useState('')
    const [deleting, setDeleting] = useState<string | null>(null)

    // --- Form State ---
    const [projectToAssign, setProjectToAssign] = useState<any | null>(null) // Shared state for assignment dialog

    // --- AI Form State ---
    const [aiForm, setAiForm] = useState({
        standardId: '',
        medium: 'english',
        subjectId: '',
        lessonId: '',
        topic: '',
        customPrompt: '',
        durationValue: '2',
        durationUnit: 'Weeks'
    })
    const [aiResult, setAiResult] = useState<any | null>(null) // Holds the full generated project object for the Success View

    // --- Manual Form State ---
    const [manualForm, setManualForm] = useState({
        title: '',
        drivingQuestion: '',
        subject: '',
        standard: '',
        duration: '2 Weeks'
    })

    // --- Assignment State ---
    const [assignDialogOpen, setAssignDialogOpen] = useState(false)
    const [selectedClassId, setSelectedClassId] = useState<string>('')
    const [assigning, setAssigning] = useState(false)

    // Fetch initial data
    useEffect(() => {
        const fetchData = async () => {
            setInitializing(true)
            try {
                await ensureCurriculumSeeded()
                const standardsData = await getStandards()
                setStandards(standardsData || [])

                const projects = await getProjects()
                setLibraryProjects(projects)

                const assigned = await getAssignedProjects()
                setAssignedProjects(assigned)

                const classesData = await getClasses()
                setClasses(classesData)
            } catch (e) {
                console.error("Failed to load data", e)
            } finally {
                setInitializing(false)
            }
        }
        fetchData()
    }, [])

    // --- Effects for AI Dropdowns ---
    useEffect(() => {
        const fetchSubjects = async () => {
            const standardName = standards.find(s => s.id.toString() === aiForm.standardId)?.name || ''
            if (standardName && aiForm.medium) {
                setSubjects([])
                setAiForm(prev => ({ ...prev, subjectId: '', lessonId: '' }))
                const subjectsData = await getSubjects(standardName, aiForm.medium)
                setSubjects(subjectsData)
            }
        }
        fetchSubjects()
    }, [aiForm.standardId, aiForm.medium, standards])

    useEffect(() => {
        const fetchLessons = async () => {
            const standardName = standards.find(s => s.id.toString() === aiForm.standardId)?.name || ''
            const subjectName = subjects.find(s => s.id.toString() === aiForm.subjectId)?.name || ''
            if (standardName && aiForm.medium && subjectName) {
                const lessonsData = await getLessons(standardName, aiForm.medium, subjectName)
                setLessons(lessonsData)
                setAiForm(prev => ({ ...prev, lessonId: '' }))
            } else {
                setLessons([])
            }
        }
        fetchLessons()
    }, [aiForm.subjectId, aiForm.standardId, aiForm.medium, standards, subjects])


    // --- Handlers ---

    async function handleAiGenerate() {
        if (!aiForm.standardId || !aiForm.subjectId || !aiForm.medium) {
            toast.error('Please fill in Standard, Medium, and Subject')
            return
        }
        setLoading(true)
        const standardName = standards.find(s => s.id.toString() === aiForm.standardId)?.name || ''
        const subjectName = subjects.find(s => s.id.toString() === aiForm.subjectId)?.name || ''
        const lessonName = lessons.find(l => l.id.toString() === aiForm.lessonId)?.name || ''

        try {
            const result = await generateProjectAI({
                standard: standardName,
                subject: subjectName,
                lesson: lessonName,
                topic: aiForm.topic || lessonName,
                duration: `${aiForm.durationValue} ${aiForm.durationUnit}`,
                customPrompt: `Medium: ${aiForm.medium}. ${aiForm.customPrompt}`,
                classId: undefined
            })

            if (result.success && result.data) {
                if (result.warning) {
                    toast.warning("Project generated with issues", { description: result.warning })
                } else {
                    toast.success('Project Generated Successfully!')
                }
                setAiResult(result.data) // Store full object for preview
            } else {
                toast.error(result.error || 'Failed')
            }
        } catch (error) {
            toast.error('Something went wrong')
        } finally {
            setLoading(false)
        }
    }

    function openAssignDialog(project: any) {
        setProjectToAssign(project)
        setAssignDialogOpen(true)
    }

    async function handleAssign() {
        if (!selectedClassId || !projectToAssign) return
        setAssigning(true)
        try {
            const res = await assignProjectToClass(projectToAssign.id, selectedClassId)
            if (res.success) {
                if (res.warning) {
                    toast.warning("Assigned with issues", { description: res.warning })
                } else {
                    toast.success(`'${projectToAssign.title}' assigned to class!`)
                }
                setAssignDialogOpen(false)
                setProjectToAssign(null)
                // If we were in AI view, we might want to stay or go to library?
                // For now, let's redirect to the new project instance which is the standard flow
                router.push(`/dashboard/projects/${res.data.id}`)
            } else {
                toast.error(res.error || 'Failed to assign')
            }
        } catch (e) {
            toast.error('Error assigning project')
        } finally {
            setAssigning(false)
        }
    }

    async function handleManualCreate() {
        if (!manualForm.title || !manualForm.subject || !manualForm.standard) {
            toast.error('Title, Standard, and Subject are required')
            return
        }
        setLoading(true)
        try {
            const res = await createProject(manualForm)
            if (res.success && res.data) {
                toast.success('Project Created!')
                router.push(`/dashboard/projects/${res.data.id}`)
            } else {
                toast.error(res.error || 'Failed')
            }
        } catch (e) {
            toast.error('Error creating project')
        } finally {
            setLoading(false)
        }
    }

    const filteredProjects = libraryProjects.filter(p =>
        p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.subject?.toLowerCase().includes(searchQuery.toLowerCase())
    )

    // --- Render Views ---

    return (
        <div className="min-h-screen bg-gray-50/50">
            {view === 'hub' && (
                <div className="max-w-6xl mx-auto py-8 px-4">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">Projects Hub</h1>
                    <p className="text-gray-500 mb-8">Manage, create, and assign your projects.</p>

                    {initializing ? (
                        <div className="flex justify-center py-12"><Loader2 className="animate-spin text-indigo-600 w-8 h-8" /></div>
                    ) : (
                        <div className="grid md:grid-cols-3 gap-6">
                            {/* Card 1: AI */}
                            <Card
                                className="relative overflow-hidden cursor-pointer hover:shadow-xl transition-all hover:-translate-y-1 group border-indigo-100"
                                onClick={() => setView('ai')}
                            >
                                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                    <Sparkles className="w-32 h-32 text-indigo-600" />
                                </div>
                                <CardHeader>
                                    <div className="w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-indigo-200">
                                        <Sparkles className="w-7 h-7 text-white" />
                                    </div>
                                    <CardTitle className="text-xl">Generate with AI</CardTitle>
                                    <CardDescription>The "Magic" Option. Create projects from curriculum instantly.</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <ul className="text-sm text-gray-500 space-y-2">
                                        <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500" /> Maharashtra Board Aligned</li>
                                        <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500" /> Auto-Rubrics & Milestones</li>
                                    </ul>
                                </CardContent>
                                <CardFooter>
                                    <Button className="w-full bg-indigo-600 hover:bg-indigo-700">Start AI Generator</Button>
                                </CardFooter>
                            </Card>

                            {/* Card 2: Library */}
                            <Card
                                className="relative overflow-hidden cursor-pointer hover:shadow-xl transition-all hover:-translate-y-1 group border-purple-100"
                                onClick={() => setView('library')}
                            >
                                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                    <Library className="w-32 h-32 text-purple-600" />
                                </div>
                                <CardHeader>
                                    <div className="w-14 h-14 bg-purple-600 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-purple-200">
                                        <Library className="w-7 h-7 text-white" />
                                    </div>
                                    <CardTitle className="text-xl">Project Library</CardTitle>
                                    <CardDescription>Browse existing projects. Filter by Standard and Subject.</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <ul className="text-sm text-gray-500 space-y-2">
                                        <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500" /> {libraryProjects.length} Projects Available</li>
                                        <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500" /> Ready to Assign</li>
                                    </ul>
                                </CardContent>
                                <CardFooter>
                                    <Button variant="outline" className="w-full border-purple-200 text-purple-700 hover:bg-purple-50">Browse Library</Button>
                                </CardFooter>
                            </Card>

                            {/* Card 3: Custom */}
                            <Card
                                className="relative overflow-hidden cursor-pointer hover:shadow-xl transition-all hover:-translate-y-1 group border-orange-100"
                                onClick={() => setView('manual')}
                            >
                                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                    <PenTool className="w-32 h-32 text-orange-600" />
                                </div>
                                <CardHeader>
                                    <div className="w-14 h-14 bg-orange-600 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-orange-200">
                                        <PenTool className="w-7 h-7 text-white" />
                                    </div>
                                    <CardTitle className="text-xl">Custom Project</CardTitle>
                                    <CardDescription>Build from scratch. You define the details.</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <ul className="text-sm text-gray-500 space-y-2">
                                        <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500" /> Full Control</li>
                                        <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500" /> Manual Entry</li>
                                    </ul>
                                </CardContent>
                                <CardFooter>
                                    <Button variant="outline" className="w-full border-orange-200 text-orange-700 hover:bg-orange-50">Create Custom</Button>
                                </CardFooter>
                            </Card>
                        </div>
                    )}

                    {/* Assigned Projects Table */}
                    {!initializing && assignedProjects.length > 0 && (
                        <div className="mt-12">
                            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                                <GraduationCap className="w-5 h-5 text-indigo-600" />
                                Assigned Projects
                                <Badge variant="secondary" className="ml-2">{assignedProjects.length}</Badge>
                            </h2>
                            <Card className="overflow-hidden">
                                <div className="divide-y divide-gray-100">
                                    {assignedProjects.map((project) => (
                                        <div key={project.id} className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors">
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-3">
                                                    <h3 className="font-semibold text-gray-900 truncate">{project.title}</h3>
                                                    <Badge variant="outline" className="shrink-0">{project.subject}</Badge>
                                                </div>
                                                <div className="flex items-center gap-4 mt-1 text-sm text-gray-500">
                                                    <span className="flex items-center gap-1">
                                                        <GraduationCap className="w-3.5 h-3.5" />
                                                        {project.class_name}
                                                    </span>
                                                    <span className="flex items-center gap-1">
                                                        <Clock className="w-3.5 h-3.5" />
                                                        {project.duration || 'No deadline'}
                                                    </span>
                                                    <span className="text-xs text-gray-400">
                                                        Assigned {new Date(project.created_at).toLocaleDateString()}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2 ml-4">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => router.push(`/dashboard/projects/${project.id}`)}
                                                    className="gap-1.5"
                                                >
                                                    <Settings className="w-3.5 h-3.5" />
                                                    Manage
                                                </Button>
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" size="icon" className="h-8 w-8">
                                                            <MoreHorizontal className="w-4 h-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        <DropdownMenuItem onClick={() => router.push(`/dashboard/projects/${project.id}/teams`)}>
                                                            <Users className="w-4 h-4 mr-2" />
                                                            Manage Teams
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem onClick={() => router.push(`/dashboard/projects/${project.id}/monitor`)}>
                                                            <Target className="w-4 h-4 mr-2" />
                                                            Monitor Progress
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem onClick={() => router.push(`/dashboard/projects/${project.id}/grades`)}>
                                                            <CheckCircle className="w-4 h-4 mr-2" />
                                                            Grade Teams
                                                        </DropdownMenuItem>
                                                        <DropdownMenuSeparator />
                                                        <DropdownMenuItem
                                                            className="text-red-600 focus:text-red-600"
                                                            onClick={async () => {
                                                                if (confirm(`Delete "${project.title}"? This cannot be undone.`)) {
                                                                    setDeleting(project.id)
                                                                    const result = await deleteProject(project.id)
                                                                    if (result.success) {
                                                                        setAssignedProjects(prev => prev.filter(p => p.id !== project.id))
                                                                        toast.success('Project deleted')
                                                                    } else {
                                                                        toast.error(result.error || 'Failed to delete')
                                                                    }
                                                                    setDeleting(null)
                                                                }
                                                            }}
                                                            disabled={deleting === project.id}
                                                        >
                                                            {deleting === project.id ? (
                                                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                                            ) : (
                                                                <Trash2 className="w-4 h-4 mr-2" />
                                                            )}
                                                            Delete Project
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </Card>
                        </div>
                    )}
                </div>
            )}

            {view === 'ai' && (
                <div className="max-w-4xl mx-auto py-8 px-4">
                    <Button variant="ghost" onClick={() => { setView('hub'); setAiResult(null); }} className="mb-4 gap-2">
                        <ArrowLeft className="w-4 h-4" /> Back to Hub
                    </Button>

                    {aiResult ? (
                        <div className="space-y-6">
                            <Card className="bg-green-50 border-green-200">
                                <CardContent className="py-8 text-center">
                                    <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <CheckCircle className="w-6 h-6" />
                                    </div>
                                    <h2 className="text-2xl font-bold text-green-900">Project Generated Successfully!</h2>
                                    <p className="text-green-700">Review the details below before assigning.</p>
                                </CardContent>
                            </Card>

                            <Card className="border-indigo-100 shadow-md">
                                <CardHeader>
                                    <div className="flex justify-between">
                                        <div>
                                            <CardTitle className="text-xl text-indigo-900">{aiResult.title}</CardTitle>
                                            <CardDescription className="mt-1">{aiResult.subject} • {aiResult.standard} • {aiResult.duration}</CardDescription>
                                        </div>
                                        <Target className="w-8 h-8 text-indigo-200" />
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <div className="p-4 bg-gray-50 rounded-lg border border-gray-100 mb-6">
                                        <h4 className="font-semibold text-sm text-gray-700 mb-1">Driving Question</h4>
                                        <p className="text-gray-600 italic">"{aiResult.driving_question}"</p>
                                    </div>

                                    <div className="space-y-4">
                                        <h4 className="font-semibold text-gray-900 border-b pb-2">Generated Milestones</h4>
                                        {aiResult.milestones?.map((m: any, i: number) => (
                                            <div key={i} className="flex gap-4 p-4 bg-white rounded-lg border border-gray-100 shadow-sm">
                                                <div className="flex-shrink-0 w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
                                                    <span className="text-indigo-700 font-bold text-sm">W{m.phase_number || m.week_number}</span>
                                                </div>
                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <h5 className="font-medium text-gray-900">{m.title}</h5>
                                                    </div>
                                                    <p className="text-sm text-gray-600 mt-1 whitespace-pre-wrap line-clamp-2">{m.description}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                                <CardFooter className="flex justify-between pt-6">
                                    <div className="flex gap-3">
                                        <Button
                                            onClick={() => openAssignDialog(aiResult)}
                                            className="bg-indigo-600 hover:bg-indigo-700 text-white gap-2"
                                        >
                                            <Users className="w-4 h-4" />
                                            Assign to Class
                                        </Button>
                                        <Button variant="outline" onClick={() => { setAiResult(null); setView('hub'); }}>
                                            Save to Library & Exit
                                        </Button>
                                    </div>
                                    <Button variant="ghost" onClick={() => setAiResult(null)}>
                                        Generate Another
                                    </Button>
                                </CardFooter>
                            </Card>
                        </div>
                    ) : (
                        <Card className="border-indigo-200 shadow-xl bg-white/50 backdrop-blur-sm">
                            <CardHeader className="bg-indigo-50 border-b border-indigo-100">
                                <CardTitle className="text-2xl flex items-center gap-2 text-indigo-900">
                                    <Sparkles className="w-6 h-6 text-indigo-600" />
                                    AI Project Generator
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-6 pt-6">
                                <div className="grid md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <Label>Standard</Label>
                                        <Select value={aiForm.standardId} onValueChange={(val) => setAiForm(prev => ({ ...prev, standardId: val }))}>
                                            <SelectTrigger><SelectValue placeholder="Select Standard" /></SelectTrigger>
                                            <SelectContent>{standards.map(s => <SelectItem key={s.id} value={s.id.toString()}>{s.name}</SelectItem>)}</SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Medium</Label>
                                        <Select value={aiForm.medium} onValueChange={(val) => setAiForm(prev => ({ ...prev, medium: val }))}>
                                            <SelectTrigger><SelectValue placeholder="Select Medium" /></SelectTrigger>
                                            <SelectContent><SelectItem value="english">English</SelectItem><SelectItem value="marathi">Marathi</SelectItem></SelectContent>
                                        </Select>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label>Subject</Label>
                                    <Select value={aiForm.subjectId} onValueChange={(val) => setAiForm(prev => ({ ...prev, subjectId: val }))} disabled={!aiForm.standardId}>
                                        <SelectTrigger><SelectValue placeholder="Select Subject" /></SelectTrigger>
                                        <SelectContent>{subjects.map(s => <SelectItem key={s.id} value={s.id.toString()}>{s.name}</SelectItem>)}</SelectContent>
                                    </Select>
                                </div>
                                <div className="grid md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <Label>Lesson</Label>
                                        <Select value={aiForm.lessonId} onValueChange={(val) => setAiForm(prev => ({ ...prev, lessonId: val }))} disabled={!aiForm.subjectId}>
                                            <SelectTrigger><SelectValue placeholder="Select Lesson" /></SelectTrigger>
                                            <SelectContent>{lessons.map(l => <SelectItem key={l.id} value={l.id.toString()}>{l.name}</SelectItem>)}</SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Topic</Label>
                                        <Input placeholder="Specific Topic" value={aiForm.topic} onChange={e => setAiForm({ ...aiForm, topic: e.target.value })} />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label>Duration</Label>
                                    <div className="flex gap-4">
                                        <Input type="number" className="w-24 border-gray-300" value={aiForm.durationValue} onChange={e => setAiForm({ ...aiForm, durationValue: e.target.value })} />
                                        <Select value={aiForm.durationUnit} onValueChange={val => setAiForm({ ...aiForm, durationUnit: val })}>
                                            <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
                                            <SelectContent><SelectItem value="Days">Days</SelectItem><SelectItem value="Weeks">Weeks</SelectItem></SelectContent>
                                        </Select>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label>Additional Instructions</Label>
                                    <Textarea placeholder="Specific focus..." value={aiForm.customPrompt} onChange={e => setAiForm({ ...aiForm, customPrompt: e.target.value })} />
                                </div>
                                <Button onClick={handleAiGenerate} disabled={loading || !aiForm.subjectId} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white">
                                    {loading ? <Loader2 className="animate-spin mr-2" /> : <Sparkles className="w-4 h-4 mr-2" />}
                                    Generate with Grok
                                </Button>
                            </CardContent>
                        </Card>
                    )}
                </div>
            )}

            {view === 'library' && (
                <div className="max-w-6xl mx-auto py-8 px-4">
                    <Button variant="ghost" onClick={() => setView('hub')} className="mb-4 gap-2">
                        <ArrowLeft className="w-4 h-4" /> Back to Hub
                    </Button>
                    <div className="mb-6 flex justify-between items-center">
                        <h1 className="text-2xl font-bold">Project Library</h1>
                        <div className="relative w-64">
                            <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-500" />
                            <Input
                                placeholder="Search projects..."
                                className="pl-8"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {filteredProjects.map(project => (
                            <Card key={project.id} className="cursor-pointer hover:shadow-lg transition-shadow">
                                <CardHeader>
                                    <CardTitle className="text-lg line-clamp-1">{project.title}</CardTitle>
                                    <CardDescription>{project.subject} • {project.standard}</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-sm text-gray-500 line-clamp-2">{project.driving_question || 'No question set.'}</p>
                                </CardContent>
                                <CardFooter className="flex justify-between border-t border-gray-100 pt-4">
                                    <Link href={`/dashboard/projects/${project.id}`}>
                                        <Button variant="ghost" size="sm">View</Button>
                                    </Link>
                                    <Button
                                        size="sm"
                                        className="bg-indigo-600 text-white"
                                        onClick={(e) => {
                                            e.stopPropagation(); // Prevent card click
                                            openAssignDialog(project);
                                        }}
                                    >
                                        Assign
                                    </Button>
                                </CardFooter>
                            </Card>
                        ))}
                        {filteredProjects.length === 0 && (
                            <div className="col-span-3 text-center py-12 text-gray-500">
                                No projects found.
                            </div>
                        )}
                    </div>
                </div>
            )}

            {view === 'manual' && (
                <div className="max-w-3xl mx-auto py-8 px-4">
                    <Button variant="ghost" onClick={() => setView('hub')} className="mb-4 gap-2">
                        <ArrowLeft className="w-4 h-4" /> Back to Hub
                    </Button>

                    <Card>
                        <CardHeader>
                            <CardTitle>Create Custom Project</CardTitle>
                            <CardDescription>Manually enter details for your project.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="space-y-2">
                                <Label>Project Title</Label>
                                <Input
                                    placeholder="e.g. History of Forts"
                                    value={manualForm.title}
                                    onChange={e => setManualForm({ ...manualForm, title: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Driving Question</Label>
                                <Textarea
                                    placeholder="e.g. Why are forts important?"
                                    value={manualForm.drivingQuestion}
                                    onChange={e => setManualForm({ ...manualForm, drivingQuestion: e.target.value })}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <Label>Standard</Label>
                                    <Input placeholder="e.g. 7th" value={manualForm.standard} onChange={e => setManualForm({ ...manualForm, standard: e.target.value })} />
                                </div>
                                <div className="space-y-2">
                                    <Label>Subject</Label>
                                    <Input placeholder="e.g. History" value={manualForm.subject} onChange={e => setManualForm({ ...manualForm, subject: e.target.value })} />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label>Duration</Label>
                                <Input placeholder="e.g. 2 Weeks" value={manualForm.duration} onChange={e => setManualForm({ ...manualForm, duration: e.target.value })} />
                            </div>
                            <Button onClick={handleManualCreate} disabled={loading} className="w-full bg-indigo-600 font-semibold text-white">
                                {loading && <Loader2 className="animate-spin mr-2" />}
                                Create & Save to Library
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            )}

            {/* Global Dialog for Assignment */}
            <Dialog open={assignDialogOpen} onOpenChange={setAssignDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Assign to Class</DialogTitle>
                        <DialogDescription>
                            Assigning <strong>{projectToAssign?.title}</strong>
                        </DialogDescription>
                    </DialogHeader>
                    <div className="py-4 space-y-4">
                        <div className="space-y-2">
                            <Label>Select Class</Label>
                            <Select value={selectedClassId} onValueChange={setSelectedClassId}>
                                <SelectTrigger><SelectValue placeholder="Choose Class" /></SelectTrigger>
                                <SelectContent>
                                    {classes.map(c => (
                                        <SelectItem key={c.id} value={c.id}>{c.name} ({c.standard})</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        {classes.length === 0 && <p className="text-sm text-red-500">No classes found.</p>}
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setAssignDialogOpen(false)}>Cancel</Button>
                        <Button onClick={handleAssign} disabled={assigning || !selectedClassId}>
                            {assigning && <Loader2 className="animate-spin mr-2 w-4 h-4" />}
                            Assign Project
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}
