
'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
    Video, Link2, FileText, Type,
    Download, ExternalLink, Play, Trash2,
    ChevronDown, ChevronUp
} from 'lucide-react'
import { deleteLessonResource, getFileUrl } from '@/app/actions/lesson-actions'

interface Resource {
    id: string
    resource_type: 'drive' | 'youtube' | 'pdf' | 'text'
    title: string
    content: string
    file_path: string | null
    file_name: string | null
    created_at: string
    created_by: string
    profiles: {
        full_name: string
    } | null
}

interface ResourceViewerProps {
    resource: Resource
    isTeacher: boolean
    fullPage?: boolean
}

export function ResourceViewer({ resource, isTeacher, fullPage = false }: ResourceViewerProps) {
    const [expanded, setExpanded] = useState(fullPage) // Always expanded if full page
    const [deleting, setDeleting] = useState(false)
    const [pdfUrl, setPdfUrl] = useState<string | null>(null)
    const router = useRouter()

    const iconMap = {
        'drive': Link2,
        'youtube': Video,
        'pdf': FileText,
        'text': Type
    }

    const colorMap = {
        'drive': 'bg-blue-100 text-blue-600',
        'youtube': 'bg-red-100 text-red-600',
        'pdf': 'bg-orange-100 text-orange-600',
        'text': 'bg-green-100 text-green-600'
    }

    const Icon = iconMap[resource.resource_type]

    // Get PDF URL if needed
    useEffect(() => {
        if (resource.resource_type === 'pdf' && resource.file_path) {
            getFileUrl(resource.file_path).then(url => setPdfUrl(url))
        }
    }, [resource])

    async function handleDelete() {
        if (!confirm('Are you sure you want to delete this resource?')) return
        setDeleting(true)
        await deleteLessonResource(resource.id)
        router.refresh()
    }

    // Extract YouTube video ID
    function getYoutubeId(url: string): string | null {
        const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/
        const match = url.match(regExp)
        return (match && match[2].length === 11) ? match[2] : null
    }

    // Convert Drive link to embed
    function getDriveEmbedUrl(url: string): string {
        // Handle various Drive URL formats
        if (url.includes('/file/d/')) {
            const fileId = url.match(/\/file\/d\/([^/]+)/)?.[1]
            if (fileId) return `https://drive.google.com/file/d/${fileId}/preview`
        }
        if (url.includes('id=')) {
            const fileId = url.match(/id=([^&]+)/)?.[1]
            if (fileId) return `https://drive.google.com/file/d/${fileId}/preview`
        }
        return url
    }

    // If full page, we render just the content without the card/accordion wrapper
    if (fullPage) {
        return (
            <div className="w-full h-full flex flex-col items-center justify-start pt-4">
                {/* YouTube Embed */}
                {resource.resource_type === 'youtube' && resource.content && (
                    <div className="w-full max-w-5xl aspect-video rounded-xl overflow-hidden bg-black shadow-lg">
                        <iframe
                            src={`https://www.youtube.com/embed/${getYoutubeId(resource.content)}`}
                            className="w-full h-full"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                        />
                    </div>
                )}

                {/* Drive Embed */}
                {resource.resource_type === 'drive' && resource.content && (
                    <div className="w-full max-w-5xl flex flex-col gap-4">
                        <div className="w-full aspect-video rounded-xl overflow-hidden border bg-gray-50 shadow-sm">
                            <iframe
                                src={getDriveEmbedUrl(resource.content)}
                                className="w-full h-full"
                                allow="autoplay"
                            />
                        </div>
                        <div className="flex gap-2 justify-end">
                            <a href={resource.content} target="_blank" rel="noopener noreferrer">
                                <Button variant="outline" className="gap-2">
                                    <ExternalLink className="w-4 h-4" />
                                    Open in Drive
                                </Button>
                            </a>
                        </div>
                    </div>
                )}

                {/* PDF Viewer */}
                {resource.resource_type === 'pdf' && pdfUrl && (
                    <div className="w-full max-w-5xl flex flex-col gap-4 h-full">
                        <div className="flex-1 w-full min-h-[85vh] rounded-xl overflow-hidden border bg-gray-50 shadow-sm">
                            <iframe
                                src={pdfUrl}
                                className="w-full h-full"
                            />
                        </div>
                        <div className="flex gap-2 justify-end">
                            <a href={pdfUrl} download={resource.file_name}>
                                <Button variant="outline" className="gap-2">
                                    <Download className="w-4 h-4" />
                                    Download PDF
                                </Button>
                            </a>
                        </div>
                    </div>
                )}

                {/* Text Notes */}
                {resource.resource_type === 'text' && resource.content && (
                    <div className="w-full max-w-4xl">
                        <div
                            className="prose prose-lg max-w-none bg-white p-8 rounded-xl border shadow-sm"
                            dangerouslySetInnerHTML={{ __html: resource.content }}
                        />
                    </div>
                )}
            </div>
        )
    }

    // Default Card View
    return (
        <Card className="overflow-hidden">
            <CardHeader
                className="py-4 cursor-pointer hover:bg-gray-50 transition-colors"
                onClick={() => setExpanded(!expanded)}
            >
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${colorMap[resource.resource_type]}`}>
                            <Icon className="w-5 h-5" />
                        </div>
                        <div>
                            <CardTitle className="text-base">{resource.title}</CardTitle>
                            <p className="text-xs text-gray-500 mt-0.5">
                                by {resource.profiles?.full_name || 'Teacher'}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">
                            {resource.resource_type === 'youtube' ? 'Video' :
                                resource.resource_type === 'drive' ? 'Drive' :
                                    resource.resource_type === 'pdf' ? 'PDF' : 'Notes'}
                        </Badge>
                        {expanded ? (
                            <ChevronUp className="w-5 h-5 text-gray-400" />
                        ) : (
                            <ChevronDown className="w-5 h-5 text-gray-400" />
                        )}
                    </div>
                </div>
            </CardHeader>

            {expanded && (
                <CardContent className="pt-0 pb-4">
                    {/* Simplified preview content for list view can go here if needed, 
                        but for now we are keeping existing behavior OR we might remove it 
                        if the user strictly wants NO expansion in the list.
                        The user said "no when tap ... open in other page".
                        So actually, we shouldn't expand at all in the list view anymore?
                        Wait, maybe we reuse this component for the list item but strip out the expansion logic.
                    */}
                    {/* ... existing detailed render logic ... */}
                    {/* YouTube Embed */}
                    {resource.resource_type === 'youtube' && resource.content && (
                        <div className="aspect-video rounded-lg overflow-hidden bg-black">
                            <iframe
                                src={`https://www.youtube.com/embed/${getYoutubeId(resource.content)}`}
                                className="w-full h-full"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                            />
                        </div>
                    )}

                    {/* Drive Embed */}
                    {resource.resource_type === 'drive' && resource.content && (
                        <div className="space-y-3">
                            <div className="aspect-video rounded-lg overflow-hidden border bg-gray-50">
                                <iframe
                                    src={getDriveEmbedUrl(resource.content)}
                                    className="w-full h-full"
                                    allow="autoplay"
                                />
                            </div>
                            <div className="flex gap-2">
                                <a href={resource.content} target="_blank" rel="noopener noreferrer">
                                    <Button variant="outline" size="sm" className="gap-2">
                                        <ExternalLink className="w-4 h-4" />
                                        Open in Drive
                                    </Button>
                                </a>
                            </div>
                        </div>
                    )}

                    {/* PDF Viewer */}
                    {resource.resource_type === 'pdf' && pdfUrl && (
                        <div className="space-y-3">
                            <div className="aspect-[4/3] rounded-lg overflow-hidden border bg-gray-50">
                                <iframe
                                    src={pdfUrl}
                                    className="w-full h-full"
                                />
                            </div>
                            <div className="flex gap-2">
                                <a href={pdfUrl} download={resource.file_name}>
                                    <Button variant="outline" size="sm" className="gap-2">
                                        <Download className="w-4 h-4" />
                                        Download PDF
                                    </Button>
                                </a>
                            </div>
                        </div>
                    )}

                    {/* Text Notes */}
                    {resource.resource_type === 'text' && resource.content && (
                        <div
                            className="prose prose-sm max-w-none bg-gray-50 rounded-lg p-4"
                            dangerouslySetInnerHTML={{ __html: resource.content }}
                        />
                    )}

                    {/* Teacher Actions */}
                    {isTeacher && (
                        <div className="flex justify-end mt-4 pt-4 border-t">
                            <Button
                                variant="ghost"
                                size="sm"
                                className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                onClick={handleDelete}
                                disabled={deleting}
                            >
                                <Trash2 className="w-4 h-4 mr-1" />
                                Delete
                            </Button>
                        </div>
                    )}
                </CardContent>
            )}
        </Card>
    )
}
