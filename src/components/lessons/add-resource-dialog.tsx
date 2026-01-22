
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Plus, Link2, Video, FileText, Type, Upload, Loader2 } from 'lucide-react'
import { addLessonResource, uploadLessonFile } from '@/app/actions/lesson-actions'
import { RichTextEditor } from '@/components/ui/rich-text-editor'

interface AddResourceDialogProps {
    classId: string
    lessonId: number
    lessonName: string
}

export function AddResourceDialog({ classId, lessonId, lessonName }: AddResourceDialogProps) {
    const [open, setOpen] = useState(false)
    const [loading, setLoading] = useState(false)
    const [activeTab, setActiveTab] = useState('text')
    const [error, setError] = useState('')
    const router = useRouter()

    // Form states
    const [title, setTitle] = useState('')
    const [driveUrl, setDriveUrl] = useState('')
    const [youtubeUrl, setYoutubeUrl] = useState('')
    const [textContent, setTextContent] = useState('')
    const [pdfFile, setPdfFile] = useState<File | null>(null)

    async function handleSubmit() {
        setError('')
        setLoading(true)

        try {
            let content = ''
            let filePath = ''
            let fileName = ''

            if (activeTab === 'drive') {
                if (!driveUrl) {
                    setError('Please enter a Google Drive URL')
                    setLoading(false)
                    return
                }
                content = driveUrl
            } else if (activeTab === 'youtube') {
                if (!youtubeUrl) {
                    setError('Please enter a YouTube URL')
                    setLoading(false)
                    return
                }
                content = youtubeUrl
            } else if (activeTab === 'pdf') {
                if (!pdfFile) {
                    setError('Please select a PDF file')
                    setLoading(false)
                    return
                }
                // Upload file first
                const uploadForm = new FormData()
                uploadForm.append('file', pdfFile)
                uploadForm.append('classId', classId)
                uploadForm.append('lessonId', lessonId.toString())

                const uploadResult = await uploadLessonFile(uploadForm)
                if (uploadResult.error) {
                    setError(uploadResult.error)
                    setLoading(false)
                    return
                }
                filePath = uploadResult.filePath!
                fileName = uploadResult.fileName!
            } else if (activeTab === 'text') {
                if (!textContent) {
                    setError('Please enter some text content')
                    setLoading(false)
                    return
                }
                content = textContent
            }

            if (!title) {
                setError('Please enter a title')
                setLoading(false)
                return
            }

            const formData = new FormData()
            formData.append('lessonId', lessonId.toString())
            formData.append('classId', classId)
            formData.append('resourceType', activeTab)
            formData.append('title', title)
            formData.append('content', content)
            formData.append('filePath', filePath)
            formData.append('fileName', fileName)

            const result = await addLessonResource(formData)

            if (result.error) {
                setError(result.error)
            } else {
                setOpen(false)
                resetForm()
                router.refresh()
            }
        } catch (err) {
            setError('Something went wrong')
        }

        setLoading(false)
    }

    function resetForm() {
        setTitle('')
        setDriveUrl('')
        setYoutubeUrl('')
        setTextContent('')
        setPdfFile(null)
        setError('')
        setActiveTab('text')
    }

    return (
        <Dialog open={open} onOpenChange={(isOpen) => {
            setOpen(isOpen)
            if (!isOpen) resetForm()
        }}>
            <DialogTrigger asChild>
                <Button className="bg-white/20 hover:bg-white/30 text-white border-0 gap-2">
                    <Plus className="w-4 h-4" />
                    Add Resource
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                    <DialogTitle>Add Learning Resource</DialogTitle>
                    <DialogDescription>
                        Add notes, videos, or documents for "{lessonName}"
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-4">
                    {/* Title */}
                    <div className="space-y-2">
                        <Label htmlFor="title">Resource Title</Label>
                        <Input
                            id="title"
                            placeholder="e.g., Introduction Video, Chapter Notes..."
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                        />
                    </div>

                    {/* Resource Type Tabs */}
                    <Tabs value={activeTab} onValueChange={setActiveTab}>
                        <TabsList className="grid grid-cols-4 w-full">
                            <TabsTrigger value="text" className="gap-1">
                                <Type className="w-4 h-4" />
                                <span className="hidden sm:inline">Notes</span>
                            </TabsTrigger>
                            <TabsTrigger value="youtube" className="gap-1">
                                <Video className="w-4 h-4" />
                                <span className="hidden sm:inline">Video</span>
                            </TabsTrigger>
                            <TabsTrigger value="drive" className="gap-1">
                                <Link2 className="w-4 h-4" />
                                <span className="hidden sm:inline">Drive</span>
                            </TabsTrigger>
                            <TabsTrigger value="pdf" className="gap-1">
                                <FileText className="w-4 h-4" />
                                <span className="hidden sm:inline">PDF</span>
                            </TabsTrigger>
                        </TabsList>

                        <TabsContent value="text" className="mt-4">
                            <div className="space-y-2">
                                <Label>Notes Content</Label>
                                <RichTextEditor
                                    content={textContent}
                                    onChange={setTextContent}
                                />
                            </div>
                        </TabsContent>

                        <TabsContent value="youtube" className="mt-4">
                            <div className="space-y-2">
                                <Label>YouTube URL</Label>
                                <Input
                                    placeholder="https://www.youtube.com/watch?v=..."
                                    value={youtubeUrl}
                                    onChange={(e) => setYoutubeUrl(e.target.value)}
                                />
                                <p className="text-xs text-gray-500">
                                    Paste any YouTube video URL - it will be embedded for students to watch
                                </p>
                            </div>
                        </TabsContent>

                        <TabsContent value="drive" className="mt-4">
                            <div className="space-y-2">
                                <Label>Google Drive Link</Label>
                                <Input
                                    placeholder="https://drive.google.com/..."
                                    value={driveUrl}
                                    onChange={(e) => setDriveUrl(e.target.value)}
                                />
                                <p className="text-xs text-gray-500">
                                    Share link from Google Drive - make sure sharing is enabled
                                </p>
                            </div>
                        </TabsContent>

                        <TabsContent value="pdf" className="mt-4">
                            <div className="space-y-2">
                                <Label>Upload PDF</Label>
                                <div className="border-2 border-dashed rounded-lg p-6 text-center">
                                    <input
                                        type="file"
                                        accept=".pdf"
                                        id="pdf-upload"
                                        className="hidden"
                                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPdfFile(e.target.files?.[0] || null)}
                                    />
                                    <label htmlFor="pdf-upload" className="cursor-pointer">
                                        {pdfFile ? (
                                            <div className="flex items-center justify-center gap-2 text-green-600">
                                                <FileText className="w-8 h-8" />
                                                <span className="font-medium">{pdfFile.name}</span>
                                            </div>
                                        ) : (
                                            <div className="text-gray-500">
                                                <Upload className="w-8 h-8 mx-auto mb-2" />
                                                <p>Click to upload PDF</p>
                                                <p className="text-xs">Max 10MB</p>
                                            </div>
                                        )}
                                    </label>
                                </div>
                            </div>
                        </TabsContent>
                    </Tabs>

                    {error && (
                        <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg">
                            {error}
                        </div>
                    )}
                </div>

                <div className="flex justify-end gap-3">
                    <Button variant="outline" onClick={() => setOpen(false)}>
                        Cancel
                    </Button>
                    <Button onClick={handleSubmit} disabled={loading}>
                        {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                        Add Resource
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    )
}
