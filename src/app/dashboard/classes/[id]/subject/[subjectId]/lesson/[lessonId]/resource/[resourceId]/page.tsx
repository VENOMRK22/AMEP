
import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Edit } from 'lucide-react'
import { ResourceViewer } from '@/components/lessons/resource-viewer'

export default async function ResourceDetailPage({
    params
}: {
    params: Promise<{ id: string; subjectId: string; lessonId: string; resourceId: string }>
}) {
    const { id: classId, subjectId, lessonId, resourceId } = await params
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login')
    }

    // Get resource
    const { data: resource } = await supabase
        .from('lesson_resources')
        .select(`
            *,
            profiles (full_name)
        `)
        .eq('id', resourceId)
        .single()

    if (!resource) {
        notFound()
    }

    // Get lesson name for breadcrumb
    const { data: lesson } = await supabase
        .from('lessons')
        .select('name')
        .eq('id', lessonId)
        .single()

    const isTeacher = user.id === resource.created_by

    return (
        <div className="max-w-4xl mx-auto p-4 md:p-8 space-y-6">
            <Link href={`/dashboard/classes/${classId}/subject/${subjectId}/lesson/${lessonId}`}>
                <Button variant="ghost" size="sm" className="mb-4 -ml-2 text-gray-500 hover:text-gray-900">
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to {lesson?.name || 'Lesson'}
                </Button>
            </Link>

            <div className="flex items-start justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">{resource.title}</h1>
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                        <span>by {resource.profiles?.full_name}</span>
                        <span>•</span>
                        <span>{new Date(resource.created_at).toLocaleDateString()}</span>
                    </div>
                </div>
            </div>

            <div className="mt-8">
                {/* Reusing ResourceViewer but we'll need to modify it or create a specific detail view 
                    to render fully expanded and without the card wrapper if desired.
                    For now, reusing it but passing a 'fullPage' prop we'll add.
                */}
                <ResourceViewer
                    resource={resource}
                    isTeacher={isTeacher}
                    fullPage={true}
                />
            </div>
        </div>
    )
}
