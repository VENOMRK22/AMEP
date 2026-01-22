'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Loader2, Calendar, BookOpen, Target, CheckCircle2, AlertTriangle } from 'lucide-react'
import { useParams } from 'next/navigation'

type Project = {
    id: string
    title: string
    driving_question: string | null
    subject: string | null
    standard: string | null
    duration: string | null
    status: string
    created_at: string
}

type Milestone = {
    id: string
    week_number: number
    title: string
    description: string | null
    type: string
}

export default function ProjectOverviewPage() {
    const params = useParams()
    const projectId = params.id as string

    const [project, setProject] = useState<Project | null>(null)
    const [milestones, setMilestones] = useState<Milestone[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        async function fetchData() {
            const supabase = createClient()

            // Fetch project
            const { data: projectData } = await supabase
                .from('projects')
                .select('*')
                .eq('id', projectId)
                .single()

            if (projectData) {
                setProject(projectData)
            }

            // Fetch milestones
            const { data: milestonesData } = await supabase
                .from('project_milestones')
                .select('*')
                .eq('project_id', projectId)
                .order('week_number')

            if (milestonesData) {
                setMilestones(milestonesData)
            }

            setLoading(false)
        }

        fetchData()
    }, [projectId])

    if (loading) {
        return (
            <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
            </div>
        )
    }

    if (!project) {
        return <div className="text-center py-12 text-gray-500">Project not found</div>
    }

    return (
        <div className="space-y-6">
            {/* Project Overview Card */}
            <Card className="border-indigo-100 bg-gradient-to-r from-indigo-50/50 to-white">
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle className="text-xl text-indigo-900">Project Overview</CardTitle>
                            <CardDescription>AI-Generated Project Based Learning Module</CardDescription>
                        </div>
                        <Badge variant={project.status === 'active' ? 'default' : 'secondary'}>
                            {project.status}
                        </Badge>
                    </div>
                </CardHeader>
                <CardContent className="space-y-4">
                    {project.driving_question && (
                        <div className="bg-white p-4 rounded-lg border border-indigo-100">
                            <div className="flex items-start gap-3">
                                <Target className="w-5 h-5 text-indigo-600 mt-0.5" />
                                <div>
                                    <p className="text-sm font-medium text-gray-500">Driving Question</p>
                                    <p className="text-gray-900 font-medium">{project.driving_question}</p>
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="grid md:grid-cols-3 gap-4">
                        <div className="flex items-center gap-3 p-3 bg-white rounded-lg border">
                            <BookOpen className="w-5 h-5 text-indigo-600" />
                            <div>
                                <p className="text-xs text-gray-500">Subject</p>
                                <p className="font-medium">{project.subject || 'N/A'}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 p-3 bg-white rounded-lg border">
                            <Calendar className="w-5 h-5 text-indigo-600" />
                            <div>
                                <p className="text-xs text-gray-500">Duration</p>
                                <p className="font-medium">{project.duration || 'N/A'}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 p-3 bg-white rounded-lg border">
                            <CheckCircle2 className="w-5 h-5 text-green-600" />
                            <div>
                                <p className="text-xs text-gray-500">Standard</p>
                                <p className="font-medium">{project.standard || 'N/A'}</p>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Milestones Section */}
            {milestones.length > 0 && (
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg">Project Milestones</CardTitle>
                        <CardDescription>Weekly breakdown of project activities</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {milestones.map((milestone, index) => (
                                <div
                                    key={milestone.id}
                                    className="flex gap-4 p-4 bg-gray-50 rounded-lg border border-gray-100 hover:bg-gray-100 transition-colors"
                                >
                                    <div className="flex-shrink-0 w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center">
                                        <span className="text-indigo-700 font-bold">W{milestone.week_number}</span>
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2">
                                            <h4 className="font-semibold text-gray-900">{milestone.title}</h4>
                                            <Badge variant="outline" className="text-xs">
                                                {milestone.type}
                                            </Badge>
                                        </div>
                                        {milestone.description && (
                                            <p className="text-sm text-gray-600 mt-1 whitespace-pre-wrap">{milestone.description}</p>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            )}

            {milestones.length === 0 && (
                <div className="space-y-4">
                    <Card className="border-yellow-200 bg-yellow-50">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-yellow-800">
                                <AlertTriangle className="h-5 w-5" />
                                Action Required: Database Setup
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="text-yellow-700">
                            <p className="font-semibold">Milestones were generated but could not be saved/loaded.</p>
                            <p className="mt-2 text-sm">
                                This is usually because the <code>project_milestones</code> table is blocked by security rules (RLS) and needs a policy update.
                            </p>
                            <div className="mt-4 p-3 bg-white rounded border border-yellow-200 text-xs font-mono overflow-x-auto">
                                <strong>Tip:</strong> Run the content of <code>fix_milestones_rls.sql</code> in your Supabase SQL Editor.
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border-dashed">
                        <CardContent className="py-8 text-center text-gray-400">
                            Waiting for database permissions...
                        </CardContent>
                    </Card>
                </div>
            )}
        </div>
    )
}
