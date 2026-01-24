'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { generateParentCode } from './actions'
import { toast } from 'sonner'
import { Loader2, Copy, RefreshCw } from 'lucide-react'

interface ProfileViewProps {
    profile: any
}

export function ProfileView({ profile }: ProfileViewProps) {
    const [loading, setLoading] = useState(false)

    const handleGenerateCode = async () => {
        setLoading(true)
        try {
            const result = await generateParentCode()
            if (result.success) {
                toast.success("Parent code generated!")
            } else {
                toast.error(result.error || "Failed to generate code")
            }
        } catch (error) {
            toast.error("An error occurred")
        } finally {
            setLoading(false)
        }
    }

    const copyToClipboard = () => {
        if (profile.parent_code) {
            navigator.clipboard.writeText(profile.parent_code)
            toast.success("Code copied to clipboard")
        }
    }

    return (
        <div className="grid gap-6 md:grid-cols-2">
            <Card>
                <CardHeader>
                    <CardTitle>Personal Information</CardTitle>
                    <CardDescription>Your basic profile details</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label>Full Name</Label>
                        <Input value={profile.full_name || ''} disabled />
                    </div>
                    <div className="space-y-2">
                        <Label>Email</Label>
                        {/* available via auth.getUser(), but usually not in public profile unless copied. 
                For now we rely on what's in 'profile' or just skip if not in table. 
                Schema summary said 'profiles' has 'full_name', 'role'. 'email' might be missing.
            */}
                        <Input value={profile.role || 'Student'} disabled />
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Parent Connection</CardTitle>
                    <CardDescription>
                        Share this code with your parent to link them to your account.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    {profile.parent_code ? (
                        <div className="space-y-4">
                            <div className="p-6 bg-muted rounded-lg text-center">
                                <p className="text-sm text-muted-foreground mb-2">Your Connection Code</p>
                                <div className="text-4xl font-mono font-bold tracking-wider select-all">
                                    {profile.parent_code}
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <Button variant="outline" className="flex-1" onClick={copyToClipboard}>
                                    <Copy className="w-4 h-4 mr-2" />
                                    Copy Code
                                </Button>
                                <Button variant="outline" onClick={handleGenerateCode} disabled={loading}>
                                    <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                                    <span className="sr-only">Regenerate</span>
                                </Button>
                            </div>
                            <p className="text-xs text-muted-foreground text-center">
                                Share this code with your parent. They can enter it during signup or in their dashboard.
                            </p>
                        </div>
                    ) : (
                        <div className="text-center py-6">
                            <p className="text-muted-foreground mb-4">
                                You haven't generated a parent code yet.
                            </p>
                            <Button onClick={handleGenerateCode} disabled={loading}>
                                {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                                Generate Parent Code
                            </Button>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
