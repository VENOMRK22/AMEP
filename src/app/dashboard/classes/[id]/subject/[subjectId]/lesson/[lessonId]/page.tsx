
import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
    ArrowLeft, BookOpen, FileText, Video, Link2, Type,
    Plus, Download, ExternalLink, Play
} from 'lucide-react'
import { AddResourceDialog } from '@/components/lessons/add-resource-dialog'
import { ResourceViewer } from '@/components/lessons/resource-viewer'

export default async function LessonDetailPage({
    params
}: {
    params: Promise<{ id: string; subjectId: string; lessonId: string }>
}) {
    const { id: classId, subjectId, lessonId } = await params
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login')
    }

    // Get class info
    const { data: classData } = await supabase
        .from('classes')
        .select('name, standard, medium, created_by')
        .eq('id', classId)
        .single()

    if (!classData) {
        notFound()
    }

    // Get lesson info
    const { data: lesson } = await supabase
        .from('lessons')
        .select('id, name, unit_name, lesson_type, sequence')
        .eq('id', lessonId)
        .single()

    if (!lesson) {
        notFound()
    }

    // Get subject info
    const { data: subject } = await supabase
        .from('subjects')
        .select('name')
        .eq('id', subjectId)
        .single()

    // Check if user is a teacher in this class
    const { data: membership } = await supabase
        .from('class_members')
        .select('role')
        .eq('class_id', classId)
        .eq('user_id', user.id)
        .eq('status', 'active')
        .single()

    const isTeacher = membership?.role === 'owner' || membership?.role === 'teacher'

    // Get resources for this lesson
    const { data: resources } = await supabase
        .from('lesson_resources')
        .select(`
            id,
            resource_type,
            title,
            content,
            file_path,
            file_name,
            sequence,
            created_at,
            created_by,
            profiles (
                full_name
            )
        `)
        .eq('lesson_id', lessonId)
        .eq('class_id', classId)
        .order('sequence', { ascending: true })

    const resourceTypeIcon = {
        'drive': Link2,
        'youtube': Video,
        'pdf': FileText,
        'text': Type
    }

    const resourceTypeLabel = {
        'drive': 'Drive Link',
        'youtube': 'Video',
        'pdf': 'PDF Document',
        'text': 'Notes'
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-700 p-6 md:p-8 text-white">
                <div className="absolute inset-0 opacity-10">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full -translate-y-1/2 translate-x-1/2" />
                </div>

                <div className="relative z-10">
                    <Link href={`/dashboard/classes/${classId}/subject/${subjectId}`}>
                        <Button variant="ghost" size="sm" className="text-white/80 hover:text-white hover:bg-white/10 -ml-2 mb-4">
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Back to {subject?.name}
                        </Button>
                    </Link>

                    <div className="flex items-start justify-between">
                        <div>
                            <div className="flex items-center gap-3 mb-2">
                                <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center font-bold text-xl">
                                    {lesson.sequence}
                                </div>
                                <div>
                                    <h1 className="text-2xl md:text-3xl font-bold">{lesson.name}</h1>
                                    {lesson.unit_name && (
                                        <p className="text-white/70">{lesson.unit_name}</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {isTeacher && (
                            <AddResourceDialog
                                classId={classId}
                                lessonId={parseInt(lessonId)}
                                lessonName={lesson.name}
                            />
                        )}
                    </div>

                    <div className="flex flex-wrap gap-2 mt-4">
                        {lesson.lesson_type && (
                            <Badge className="bg-white/20 text-white border-0">
                                {lesson.lesson_type}
                            </Badge>
                        )}
                        <Badge className="bg-white/20 text-white border-0">
                            {subject?.name}
                        </Badge>
                        <Badge className="bg-white/20 text-white border-0">
                            {classData.standard} • {classData.medium}
                        </Badge>
                    </div>
                </div>
            </div>

            {/* Resources */}
            {resources && resources.length > 0 ? (
                <div className="space-y-4">
                    <h2 className="text-lg font-semibold text-gray-900">Learning Materials</h2>
                    <div className="grid gap-4">
                        {resources.map((resource: any) => {
                            const Icon = resourceTypeIcon[resource.resource_type as keyof typeof resourceTypeIcon]
                            const colorClass = resource.resource_type === 'drive' ? 'bg-blue-100 text-blue-600' :
                                resource.resource_type === 'youtube' ? 'bg-red-100 text-red-600' :
                                    resource.resource_type === 'pdf' ? 'bg-orange-100 text-orange-600' :
                                        'bg-green-100 text-green-600'

                            return (
                                <Link
                                    key={resource.id}
                                    href={`/dashboard/classes/${classId}/subject/${subjectId}/lesson/${lessonId}/resource/${resource.id}`}
                                >
                                    <div className="group bg-white rounded-xl border p-4 flex items-center justify-between hover:border-indigo-200 hover:shadow-md transition-all cursor-pointer">
                                        <div className="flex items-center gap-4">
                                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${colorClass} group-hover:scale-110 transition-transform`}>
                                                <Icon className="w-6 h-6" />
                                            </div>
                                            <div>
                                                <h3 className="font-semibold text-gray-900 group-hover:text-indigo-700 transition-colors">
                                                    {resource.title}
                                                </h3>
                                                <div className="flex items-center gap-2 mt-1">
                                                    <Badge variant="secondary" className="text-xs font-normal bg-gray-100 text-gray-500 group-hover:bg-indigo-50 group-hover:text-indigo-600 border-0">
                                                        {resourceTypeLabel[resource.resource_type as keyof typeof resourceTypeLabel]}
                                                    </Badge>
                                                    <span className="text-xs text-gray-400">•</span>
                                                    <span className="text-xs text-gray-400">by {resource.profiles?.full_name}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                                            <ArrowLeft className="w-4 h-4 rotate-180" />
                                        </div>
                                    </div>
                                </Link>
                            )
                        })}
                    </div>
                </div>
            ) : (
                <Card className="border-dashed">
                    <CardContent className="py-16 text-center">
                        <BookOpen className="w-12 h-12 mx-auto text-gray-300 mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-1">No Resources Yet</h3>
                        <p className="text-gray-500 mb-4">
                            {isTeacher
                                ? "Add notes, videos, or documents for this lesson."
                                : "Your teacher hasn't added any resources for this lesson yet."
                            }
                        </p>
                        {isTeacher && (
                            <AddResourceDialog
                                classId={classId}
                                lessonId={parseInt(lessonId)}
                                lessonName={lesson.name}
                            />
                        )}
                    </CardContent>
                </Card>
            )}
        </div>
    )
}
