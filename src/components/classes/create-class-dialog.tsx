
'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { createClass } from '@/app/actions/class-actions'
import { Plus, Copy, Check } from 'lucide-react'
import { useRouter } from 'next/navigation'

const standards = ["7th", "8th", "9th", "10th"]
const mediums = ["English", "Marathi"]

export function CreateClassDialog() {
    const [open, setOpen] = useState(false)
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState('')
    const [createdCode, setCreatedCode] = useState('')
    const [copied, setCopied] = useState(false)
    const router = useRouter()

    async function handleSubmit(formData: FormData) {
        setIsLoading(true)
        setError('')

        const result = await createClass(formData)

        setIsLoading(false)

        if (result.error) {
            setError(result.error)
        } else if (result.success && result.joinCode) {
            setCreatedCode(result.joinCode)
        }
    }

    function copyCode() {
        navigator.clipboard.writeText(createdCode)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }

    function handleClose() {
        setOpen(false)
        setCreatedCode('')
        setError('')
        if (createdCode) {
            router.refresh()
        }
    }

    return (
        <Dialog open={open} onOpenChange={(o) => { if (!o) handleClose(); else setOpen(true) }}>
            <DialogTrigger asChild>
                <Button className="bg-indigo-600 hover:bg-indigo-700 gap-2">
                    <Plus className="w-4 h-4" />
                    Create Class
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
                {!createdCode ? (
                    <>
                        <DialogHeader>
                            <DialogTitle>Create a New Class</DialogTitle>
                            <DialogDescription>
                                Set up a class and get a join code for students and teachers.
                            </DialogDescription>
                        </DialogHeader>
                        <form action={handleSubmit} className="space-y-4 mt-4">
                            <div className="space-y-2">
                                <Label htmlFor="name">Class Name</Label>
                                <Input
                                    id="name"
                                    name="name"
                                    placeholder="e.g. 10th A - Science Batch"
                                    required
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Standard</Label>
                                    <Select name="standard" required>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {standards.map(s => (
                                                <SelectItem key={s} value={s}>{s}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label>Medium</Label>
                                    <Select name="medium" required>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {mediums.map(m => (
                                                <SelectItem key={m} value={m}>{m}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            {error && (
                                <p className="text-sm text-red-600 bg-red-50 p-2 rounded">{error}</p>
                            )}

                            <Button type="submit" className="w-full" disabled={isLoading}>
                                {isLoading ? 'Creating...' : 'Create Class'}
                            </Button>
                        </form>
                    </>
                ) : (
                    <>
                        <DialogHeader>
                            <DialogTitle className="text-emerald-600">Class Created! 🎉</DialogTitle>
                            <DialogDescription>
                                Share this code with students and teachers to join.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="mt-4 space-y-4">
                            <div className="bg-gray-50 border-2 border-dashed border-gray-200 rounded-xl p-6 text-center">
                                <p className="text-sm text-gray-500 mb-2">Join Code</p>
                                <p className="text-4xl font-mono font-bold tracking-widest text-gray-900">
                                    {createdCode}
                                </p>
                            </div>
                            <Button onClick={copyCode} variant="outline" className="w-full gap-2">
                                {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                                {copied ? 'Copied!' : 'Copy Code'}
                            </Button>
                            <Button onClick={handleClose} className="w-full">
                                Done
                            </Button>
                        </div>
                    </>
                )}
            </DialogContent>
        </Dialog>
    )
}
