
'use client'

import { Button } from '@/components/ui/button'
import { approveTeacher, rejectTeacher } from '@/app/actions/class-actions'
import { CheckCircle, XCircle } from 'lucide-react'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

export function ApproveRejectButtons({ memberId }: { memberId: string }) {
    const [loading, setLoading] = useState<'approve' | 'reject' | null>(null)
    const router = useRouter()

    async function handleApprove() {
        setLoading('approve')
        await approveTeacher(memberId)
        setLoading(null)
        router.refresh()
    }

    async function handleReject() {
        setLoading('reject')
        await rejectTeacher(memberId)
        setLoading(null)
        router.refresh()
    }

    return (
        <div className="flex gap-2">
            <Button
                size="sm"
                onClick={handleApprove}
                disabled={loading !== null}
                className="bg-emerald-600 hover:bg-emerald-700 gap-1"
            >
                <CheckCircle className="w-4 h-4" />
                {loading === 'approve' ? '...' : 'Approve'}
            </Button>
            <Button
                size="sm"
                variant="outline"
                onClick={handleReject}
                disabled={loading !== null}
                className="text-red-600 border-red-200 hover:bg-red-50 gap-1"
            >
                <XCircle className="w-4 h-4" />
                {loading === 'reject' ? '...' : 'Reject'}
            </Button>
        </div>
    )
}
