import { Button } from '@/components/ui/button'
import { endLiveSession } from '../../actions'
import { finalizeAttendance } from '../actions'
import { useState } from 'react'
import { LogOut, ClipboardCheck } from 'lucide-react'
import { toast } from 'sonner'

export function EndSessionButton({ sessionId }: { sessionId: string }) {
    const [isLoading, setIsLoading] = useState(false)

    const handleEnd = async () => {
        if (!confirm('Are you sure you want to end this class? This will finalize attendance.')) return

        setIsLoading(true)
        try {
            // 1. Calculate Attendance
            const result = await finalizeAttendance(sessionId)

            if (result.success) {
                toast.success("Attendance Finalized", {
                    description: `Present: ${result.present} | Absent: ${result.absent}`
                })
            } else {
                toast.error("Attendance Error", { description: result.error as string })
            }

            // 2. End Session Loop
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
            className="bg-red-600 hover:bg-red-700 text-white gap-2"
        >
            <LogOut className="w-4 h-4" />
            End Class
        </Button>
    )
}
