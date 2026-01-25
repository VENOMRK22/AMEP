'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Users, RefreshCw, Copy, Check } from 'lucide-react'
import { generateStudentParentCode } from '@/app/actions/teacher-student-actions'
import { toast } from 'sonner'

interface ParentCodeCardProps {
    studentId: string
    initialCode?: string
}

export function ParentCodeCard({ studentId, initialCode }: ParentCodeCardProps) {
    const [code, setCode] = useState<string | undefined>(initialCode)
    const [isLoading, setIsLoading] = useState(false)
    const [isCopied, setIsCopied] = useState(false)

    const handleGenerate = async () => {
        setIsLoading(true)
        try {
            const result = await generateStudentParentCode(studentId)
            if (result.success && result.code) {
                setCode(result.code)
                toast.success('Parent code generated successfully')
            } else {
                toast.error('Failed to generate code')
            }
        } catch (error) {
            toast.error('An error occurred')
        } finally {
            setIsLoading(false)
        }
    }

    const copyToClipboard = () => {
        if (!code) return
        navigator.clipboard.writeText(code)
        setIsCopied(true)
        toast.info('Code copied to clipboard')
        setTimeout(() => setIsCopied(false), 2000)
    }

    return (
        <Card>
            <CardHeader className="pb-2">
                <CardTitle className="text-base font-medium text-gray-500 uppercase tracking-wide flex items-center gap-2">
                    <Users className="w-4 h-4" /> Parent Connection
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="flex flex-col gap-4">
                    <p className="text-sm text-gray-600">
                        Share this code with the parent to link their account to this student.
                    </p>

                    {code ? (
                        <div className="flex items-center gap-2">
                            <div className="bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg px-4 py-3 text-2xl font-mono font-bold tracking-widest text-center flex-1 text-gray-800">
                                {code}
                            </div>
                            <Button variant="outline" size="icon" className="h-14 w-14 shrink-0" onClick={copyToClipboard}>
                                {isCopied ? <Check className="w-5 h-5 text-green-600" /> : <Copy className="w-5 h-5" />}
                            </Button>
                        </div>
                    ) : (
                        <div className="text-center py-4 bg-gray-50 rounded-lg border border-gray-100">
                            <span className="text-gray-400 text-sm italic">No code generated yet</span>
                        </div>
                    )}

                    <Button
                        onClick={handleGenerate}
                        disabled={isLoading}
                        variant={code ? "outline" : "default"}
                        className="w-full"
                    >
                        {isLoading ? (
                            <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                        ) : (
                            <RefreshCw className="w-4 h-4 mr-2" />
                        )}
                        {code ? 'Regenerate Code' : 'Generate Code'}
                    </Button>
                </div>
            </CardContent>
        </Card>
    )
}
