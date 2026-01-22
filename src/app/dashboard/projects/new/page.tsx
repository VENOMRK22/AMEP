'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Sparkles, Library, PenTool, Loader2, CheckCircle, BookOpen, Search, ArrowLeft, Plus } from 'lucide-react'
import { getClasses, createProject, getProjects } from '@/app/actions/pbl-actions'
import { generateProjectAI } from '@/app/actions/pbl-ai-actions'
import { getStandards, getSubjects, getLessons, ensureCurriculumSeeded } from '@/app/actions/curriculum-data'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function NewProjectPage() {
    const router = useRouter()
    const [view, setView] = useState<'hub' | 'ai' | 'library' | 'manual'>('hub')
    const [loading, setLoading] = useState(false)
    const [initializing, setInitializing] = useState(true)

    // Data for Dropdowns
    const [standards, setStandards] = useState<{ id: number, name: string }[]>([])
    const [subjects, setSubjects] = useState<{ id: number, name: string }[]>([])
    const [lessons, setLessons] = useState<{ id: number, name: string }[]>([])

    // Data for Library
    const [libraryProjects, setLibraryProjects] = useState<any[]>([])
    const [searchQuery, setSearchQuery] = useState('')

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
    const [aiResultId, setAiResultId] = useState<string | null>(null) // To show success options

    // --- Manual Form State ---
    const [manualForm, setManualForm] = useState({
        title: '',
        drivingQuestion: '',
        subject: '',
        standard: '',
        duration: '2 Weeks'
    })

    // Fetch initial data
    useEffect(() => {
        const fetchData = async () => {
            setInitializing(true)
            try {
                await ensureCurriculumSeeded()
                const standardsData = await getStandards()
                setStandards(standardsData || [])

                // Fetch library projects roughly
                const projects = await getProjects()
                setLibraryProjects(projects)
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
                toast.success('Project Generated!')
                setAiResultId(result.data.id) // Show success options
            } else {
                toast.error(result.error || 'Failed')
            }
        } catch (error) {
            toast.error('Something went wrong')
        } finally {
            setLoading(false)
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

    // --- Render Views ---

    if (view === 'hub') {
        return (
            <div className="max-w-6xl mx-auto py-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Create New Project</h1>
                <p className="text-gray-500 mb-8">Choose how you want to start your new project based learning module.</p>

                {initializing ? (
                    <div className="flex justify-center py-12"><Loader2 className="animate-spin text-indigo-600" /></div>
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
                                <CardDescription>The "Magic" Option. Create full projects from your textbook curriculum instantly.</CardDescription>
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
                                <CardDescription>Browse existing projects. Filter by Standard and Subject to find what you need.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <ul className="text-sm text-gray-500 space-y-2">
                                    <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500" /> Proven Projects</li>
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
                                <CardDescription>Build from scratch. You define the driving question, milestones, and details.</CardDescription>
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
            </div>
        )
    }

    if (view === 'ai') {
        return (
            <div className="max-w-4xl mx-auto py-8">
                <Button variant="ghost" onClick={() => { setView('hub'); setAiResultId(null); }} className="mb-4 gap-2">
                    <ArrowLeft className="w-4 h-4" /> Back to Hub
                </Button>

                {aiResultId ? (
                    <Card className="bg-green-50 border-green-200">
                        <CardContent className="py-12 text-center space-y-6">
                            <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto">
                                <CheckCircle className="w-8 h-8" />
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold text-green-900">Project Generated Successfully!</h2>
                                <p className="text-green-700 max-w-md mx-auto mt-2">
                                    Your project is ready. It has been saved to your library. What would you like to do next?
                                </p>
                            </div>
                            <div className="flex justify-center gap-4">
                                <Button
                                    className="bg-green-600 hover:bg-green-700 text-white"
                                    onClick={() => router.push(`/dashboard/projects/${aiResultId}`)}
                                >
                                    Assign & View Project
                                </Button>
                                <Button variant="outline" onClick={() => setAiResultId(null)}>
                                    Generate Another
                                </Button>
                                <Button variant="ghost" onClick={() => router.push('/dashboard/projects')}>
                                    Go to Library
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                ) : (
                    <Card className="border-indigo-200 shadow-xl bg-white/50 backdrop-blur-sm">
                        <CardHeader className="bg-indigo-50 border-b border-indigo-100">
                            <CardTitle className="text-2xl flex items-center gap-2 text-indigo-900">
                                <Sparkles className="w-6 h-6 text-indigo-600" />
                                AI Project Generator
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6 pt-6">
                            {/* ... EXACT COPY OF PREVIOUS AI FORM INPUTS ... */}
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
                                    <Input type="number" className="w-24" value={aiForm.durationValue} onChange={e => setAiForm({ ...aiForm, durationValue: e.target.value })} />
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
                                {loading && <Loader2 className="animate-spin mr-2" />}
                                Generate Project
                            </Button>
                        </CardContent>
                    </Card>
                )}
            </div>
        )
    }

    if (view === 'library') {
        const filteredProjects = libraryProjects.filter(p =>
            p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.subject?.toLowerCase().includes(searchQuery.toLowerCase())
        )

        return (
            <div className="max-w-6xl mx-auto py-8">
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
                                    <Button variant="ghost" size="sm">View Details</Button>
                                </Link>
                                <Link href={`/dashboard/projects/${project.id}`}>
                                    <Button size="sm" className="bg-indigo-600 text-white">Assign</Button>
                                </Link>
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
        )
    }

    if (view === 'manual') {
        return (
            <div className="max-w-3xl mx-auto py-8">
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
        )
    }

    return <div>Error: Unknown View</div>
}
