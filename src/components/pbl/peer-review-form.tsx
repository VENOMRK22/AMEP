'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import { Textarea } from '@/components/ui/textarea'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { CheckCircle, Loader2, Star, Lock } from 'lucide-react'
import { toast } from 'sonner'
import { submitPeerReview, getMyPeerReviews } from '@/app/actions/student-pbl-actions'

type TeamMember = {
    id: string
    name: string
    avatar_url?: string
}

interface PeerReviewFormProps {
    projectId: string
    members: TeamMember[]
    currentUserId: string
}

type ReviewData = {
    collaboration: number
    contribution: number
    communication: number
    comments: string
}

export function PeerReviewForm({ projectId, members, currentUserId }: PeerReviewFormProps) {
    const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null)
    const [reviews, setReviews] = useState<Record<string, ReviewData>>({})
    const [submittedIds, setSubmittedIds] = useState<Set<string>>(new Set())
    const [isSubmitting, setIsSubmitting] = useState(false)

    // Filter out current user from reviewable members
    const reviewableMembers = members.filter(m => m.id !== currentUserId)

    const currentReview = selectedMember ? reviews[selectedMember.id] : null

    function updateReview(field: keyof ReviewData, value: number | string) {
        if (!selectedMember) return
        setReviews(prev => ({
            ...prev,
            [selectedMember.id]: {
                ...prev[selectedMember.id] || { collaboration: 3, contribution: 3, communication: 3, comments: '' },
                [field]: value
            }
        }))
    }

    async function handleSubmit() {
        if (!selectedMember || !currentReview) return

        setIsSubmitting(true)
        const result = await submitPeerReview(projectId, selectedMember.id, {
            collaboration: currentReview.collaboration,
            contribution: currentReview.contribution,
            communication: currentReview.communication,
            comments: currentReview.comments
        })

        if (result.success) {
            toast.success(`Review submitted for ${selectedMember.name}`)
            setSubmittedIds(prev => new Set([...prev, selectedMember.id]))
            setSelectedMember(null)
        } else {
            toast.error(result.error || 'Failed to submit review')
        }
        setIsSubmitting(false)
    }

    if (reviewableMembers.length === 0) {
        return (
            <Card className="border-dashed">
                <CardContent className="py-16 text-center">
                    <Star className="w-12 h-12 mx-auto text-gray-300 mb-4" />
                    <p className="text-gray-500">No teammates to review yet.</p>
                </CardContent>
            </Card>
        )
    }

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Member Selection */}
            <Card className="lg:col-span-1">
                <CardHeader>
                    <CardTitle className="text-base">Select Teammate</CardTitle>
                    <CardDescription>Choose a team member to review</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                    {reviewableMembers.map(member => {
                        const isSubmitted = submittedIds.has(member.id)
                        return (
                            <button
                                key={member.id}
                                onClick={() => !isSubmitted && setSelectedMember(member)}
                                disabled={isSubmitted}
                                className={`
                                    w-full flex items-center gap-3 p-3 rounded-lg transition-all text-left
                                    ${selectedMember?.id === member.id ? 'bg-blue-50 border-2 border-blue-300' : 'bg-gray-50 border-2 border-transparent hover:bg-gray-100'}
                                    ${isSubmitted ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}
                                `}
                            >
                                <Avatar className="w-10 h-10">
                                    <AvatarImage src={member.avatar_url} />
                                    <AvatarFallback className="bg-blue-100 text-blue-700">
                                        {member.name.charAt(0).toUpperCase()}
                                    </AvatarFallback>
                                </Avatar>
                                <div className="flex-1 min-w-0">
                                    <p className="font-medium text-gray-900 truncate">{member.name}</p>
                                    {isSubmitted && (
                                        <p className="text-xs text-green-600 flex items-center gap-1">
                                            <CheckCircle className="w-3 h-3" />
                                            Reviewed
                                        </p>
                                    )}
                                </div>
                            </button>
                        )
                    })}
                </CardContent>
            </Card>

            {/* Review Form */}
            <Card className="lg:col-span-2">
                {selectedMember ? (
                    <>
                        <CardHeader>
                            <div className="flex items-center gap-4">
                                <Avatar className="w-12 h-12">
                                    <AvatarImage src={selectedMember.avatar_url} />
                                    <AvatarFallback className="bg-blue-100 text-blue-700 text-lg">
                                        {selectedMember.name.charAt(0).toUpperCase()}
                                    </AvatarFallback>
                                </Avatar>
                                <div>
                                    <CardTitle>Review for {selectedMember.name}</CardTitle>
                                    <CardDescription className="flex items-center gap-1 mt-1">
                                        <Lock className="w-3 h-3" />
                                        Your review is anonymous
                                    </CardDescription>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <ReviewSlider
                                label="Collaboration"
                                description="How well did they work with the team?"
                                value={currentReview?.collaboration || 3}
                                onChange={(v) => updateReview('collaboration', v)}
                            />
                            <ReviewSlider
                                label="Contribution"
                                description="How much did they contribute to the project?"
                                value={currentReview?.contribution || 3}
                                onChange={(v) => updateReview('contribution', v)}
                            />
                            <ReviewSlider
                                label="Communication"
                                description="How well did they communicate?"
                                value={currentReview?.communication || 3}
                                onChange={(v) => updateReview('communication', v)}
                            />

                            <div>
                                <label className="text-sm font-medium text-gray-700 mb-2 block">
                                    Additional Comments (Optional)
                                </label>
                                <Textarea
                                    placeholder="Any additional feedback for your teacher..."
                                    value={currentReview?.comments || ''}
                                    onChange={(e) => updateReview('comments', e.target.value)}
                                    rows={3}
                                />
                            </div>

                            <Button
                                onClick={handleSubmit}
                                disabled={isSubmitting}
                                className="w-full bg-blue-600 hover:bg-blue-700"
                            >
                                {isSubmitting ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                    'Submit Review'
                                )}
                            </Button>
                        </CardContent>
                    </>
                ) : (
                    <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                        <Star className="w-12 h-12 text-gray-300 mb-4" />
                        <p className="text-gray-500">Select a teammate to begin your review</p>
                    </CardContent>
                )}
            </Card>
        </div>
    )
}

function ReviewSlider({ label, description, value, onChange }: {
    label: string
    description: string
    value: number
    onChange: (value: number) => void
}) {
    const labels = ['Poor', 'Below Avg', 'Average', 'Good', 'Excellent']

    return (
        <div className="space-y-3">
            <div className="flex justify-between">
                <div>
                    <p className="font-medium text-gray-900">{label}</p>
                    <p className="text-xs text-gray-500">{description}</p>
                </div>
                <Badge variant={value >= 4 ? 'default' : value >= 3 ? 'secondary' : 'destructive'}>
                    {labels[value - 1]}
                </Badge>
            </div>
            <Slider
                value={[value]}
                onValueChange={([v]) => onChange(v)}
                min={1}
                max={5}
                step={1}
                className="w-full"
            />
            <div className="flex justify-between text-[10px] text-gray-400 px-1">
                <span>1</span>
                <span>2</span>
                <span>3</span>
                <span>4</span>
                <span>5</span>
            </div>
        </div>
    )
}
