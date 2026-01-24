'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { PlayCircle, AlertCircle, Video } from 'lucide-react'
import { startLiveSession, getClassSubjects } from './actions'
import Link from 'next/link'

export function StartSessionCard({ classes }: { classes: any[] }) {
    const [selectedClass, setSelectedClass] = useState<string>('')
    const [subject, setSubject] = useState<string>('')
    const [subjectsList, setSubjectsList] = useState<string[]>([])
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        if (selectedClass) {
            setSubject('') // Reset subject when class changes
            setSubjectsList([])
            getClassSubjects(selectedClass)
                .then(setSubjectsList)
                .catch(console.error)
        }
    }, [selectedClass])

    const handleStart = async () => {
        if (!selectedClass || !subject) {
            setError('Please select both a class and a subject')
            return
        }

        setIsLoading(true)
        setError(null)
        try {
            await startLiveSession(selectedClass, subject)
        } catch (error) {
            console.error(error)
            setError('Failed to start session. Please try again.')
            setIsLoading(false)
        }
    }

    if (classes.length === 0) {
        return (
            <div className="text-sm text-gray-500 italic">
                You need to create a class before you can start a live session.
                <br />
                <Link href="/dashboard/classes" className="text-indigo-600 hover:underline">
                    Go to Classes &rarr;
                </Link>
            </div>
        )
    }

    return (
        <div className="space-y-4">
            {error && (
                <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" />
                    {error}
                </div>
            )}

            <div className="grid gap-4 md:grid-cols-[1fr_1fr_auto] items-end">
                <div className="space-y-2">
                    <Label>Select Class</Label>
                    <Select value={selectedClass} onValueChange={setSelectedClass}>
                        <SelectTrigger>
                            <SelectValue placeholder="Choose a class..." />
                        </SelectTrigger>
                        <SelectContent>
                            {classes.map((cls) => (
                                <SelectItem key={cls.id} value={cls.id}>
                                    {cls.name} ({cls.standard})
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                <div className="space-y-2">
                    <Label>Subject</Label>
                    <Select value={subject} onValueChange={setSubject} disabled={!selectedClass}>
                        <SelectTrigger>
                            <SelectValue placeholder={selectedClass ? "Choose subject..." : "Select class first"} />
                        </SelectTrigger>
                        <SelectContent>
                            {subjectsList.length > 0 ? (
                                subjectsList.map((subj) => (
                                    <SelectItem key={subj} value={subj}>
                                        {subj}
                                    </SelectItem>
                                ))
                            ) : (
                                <SelectItem value="General" disabled>
                                    Loading subjects...
                                </SelectItem>
                            )}
                        </SelectContent>
                    </Select>
                </div>
                <Button
                    onClick={handleStart}
                    disabled={!selectedClass || !subject || isLoading}
                    className="bg-red-600 hover:bg-red-700 text-white"
                >
                    {isLoading ? 'Starting...' : (
                        <>
                            <PlayCircle className="w-4 h-4 mr-2" />
                            Start Live
                        </>
                    )}
                </Button>
            </div>
        </div>
    )
}

export function ActiveSessionAlert({ subject, className, sessionId }: { subject: string, className: string, sessionId: string }) {
    return (
        <div className="bg-red-50 border border-red-100 rounded-xl p-6 flex flex-col md:flex-row items-center justify-between gap-4 animate-in slide-in-from-top duration-500">
            <div className="flex items-center gap-4">
                <div className="relative">
                    <span className="absolute -right-1 -top-1 w-3 h-3 bg-red-600 rounded-full animate-ping" />
                    <div className="bg-red-100 p-3 rounded-full">
                        <Video className="w-6 h-6 text-red-600" />
                    </div>
                </div>
                <div>
                    <h3 className="font-bold text-gray-900 border-b-2 border-transparent hover:border-red-600 transition-colors inline-block cursor-default">
                        Live Now: {subject}
                    </h3>
                    <p className="text-sm text-gray-600">
                        {className} is currently in a live session
                    </p>
                </div>
            </div>

            <Link href={`/dashboard/live-sessions/${sessionId}`}>
                <Button className="bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-200 px-8">
                    Join Class &rarr;
                </Button>
            </Link>
        </div>
    )
}
