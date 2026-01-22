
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
import { joinClassAsStudent, joinClassAsTeacher } from '@/app/actions/class-actions'
import { LogIn, CheckCircle, Clock } from 'lucide-react'
import { useRouter } from 'next/navigation'

const subjectsList = ["English", "Marathi", "Hindi", "Mathematics", "Science", "Geography", "History"]

export function JoinClassDialog({ userRole }: { userRole: 'student' | 'teacher' }) {
    const [open, setOpen] = useState(false)
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState(false)
    const [pending, setPending] = useState(false)
    const router = useRouter()

    async function handleSubmit(formData: FormData) {
        setIsLoading(true)
        setError('')

        const result = userRole === 'student'
            ? await joinClassAsStudent(formData)
            : await joinClassAsTeacher(formData)

        setIsLoading(false)

        if (result.error) {
            setError(result.error)
        } else if (result.success) {
            if ('pending' in result && result.pending) {
                setPending(true)
            } else {
                setSuccess(true)
            }
        }
    }

    function handleClose() {
        setOpen(false)
        setSuccess(false)
        setPending(false)
        setError('')
        router.refresh()
    }

    return (
        <Dialog open={open} onOpenChange={(o) => { if (!o) handleClose(); else setOpen(true) }}>
            <DialogTrigger asChild>
                <Button variant="outline" className="gap-2">
                    <LogIn className="w-4 h-4" />
                    Join Class
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
                {!success && !pending ? (
                    <>
                        <DialogHeader>
                            <DialogTitle>Join a Class</DialogTitle>
                            <DialogDescription>
                                Enter the 6-digit code shared by your {userRole === 'student' ? 'teacher' : 'class owner'}.
                            </DialogDescription>
                        </DialogHeader>
                        <form action={handleSubmit} className="space-y-4 mt-4">
                            <div className="space-y-2">
                                <Label htmlFor="joinCode">Join Code</Label>
                                <Input
                                    id="joinCode"
                                    name="joinCode"
                                    placeholder="e.g. ABC123"
                                    className="text-center text-2xl font-mono tracking-widest uppercase"
                                    maxLength={6}
                                    required
                                />
                            </div>

                            {userRole === 'student' ? (
                                <div className="space-y-2">
                                    <Label htmlFor="rollNumber">Your Roll Number</Label>
                                    <Input
                                        id="rollNumber"
                                        name="rollNumber"
                                        type="number"
                                        placeholder="e.g. 15"
                                        min={1}
                                        required
                                    />
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    <Label>Subject You Teach</Label>
                                    <Select name="subject" required>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select subject" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {subjectsList.map(s => (
                                                <SelectItem key={s} value={s}>{s}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <p className="text-xs text-gray-500">
                                        Your request will be sent to the class owner for approval.
                                    </p>
                                </div>
                            )}

                            {error && (
                                <p className="text-sm text-red-600 bg-red-50 p-2 rounded">{error}</p>
                            )}

                            <Button type="submit" className="w-full" disabled={isLoading}>
                                {isLoading ? 'Joining...' : 'Join Class'}
                            </Button>
                        </form>
                    </>
                ) : success ? (
                    <>
                        <div className="text-center py-6 space-y-4">
                            <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto">
                                <CheckCircle className="w-8 h-8 text-emerald-600" />
                            </div>
                            <DialogTitle className="text-emerald-600">You're In! 🎉</DialogTitle>
                            <DialogDescription>
                                You have successfully joined the class.
                            </DialogDescription>
                            <Button onClick={handleClose} className="w-full">
                                Go to My Classes
                            </Button>
                        </div>
                    </>
                ) : (
                    <>
                        <div className="text-center py-6 space-y-4">
                            <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto">
                                <Clock className="w-8 h-8 text-amber-600" />
                            </div>
                            <DialogTitle className="text-amber-600">Request Sent</DialogTitle>
                            <DialogDescription>
                                Your request to join has been sent to the class owner. You'll be added once they approve.
                            </DialogDescription>
                            <Button onClick={handleClose} className="w-full">
                                Got it
                            </Button>
                        </div>
                    </>
                )}
            </DialogContent>
        </Dialog>
    )
}
