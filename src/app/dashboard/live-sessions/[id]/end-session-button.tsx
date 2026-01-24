'use client'

import { Button } from '@/components/ui/button'
import { endLiveSession } from '../../actions'
import { useState } from 'react'
import { LogOut } from 'lucide-react'

export function EndSessionButton({ sessionId }: { sessionId: string }) {
    const [isLoading, setIsLoading] = useState(false)

    const handleEnd = async () => {
        if (!confirm('Are you sure you want to end this class for everyone?')) return

        setIsLoading(true)
        try {
            await endLiveSession(sessionId)
        } catch (error) {
            console.error(error)
            alert('Failed to end session')
            setIsLoading(false)
        }
    }

    return (
        <Button
            variant="destructive"
            size="sm"
            onClick={handleEnd}
            disabled={isLoading}
            className="bg-red-600 hover:bg-red-700 text-white"
        >
            <LogOut className="w-4 h-4 mr-2" />
            End Class
        </Button>
    )
}
