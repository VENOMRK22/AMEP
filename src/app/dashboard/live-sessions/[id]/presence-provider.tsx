'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { RealtimeChannel } from '@supabase/supabase-js'

export function LiveSessionPresence({
    sessionId,
    user,
    children
}: {
    sessionId: string,
    user: any,
    children: (channel: RealtimeChannel | null) => React.ReactNode
}) {
    const [channel, setChannel] = useState<RealtimeChannel | null>(null)

    useEffect(() => {
        if (!user?.id) {
            console.log('⏳ [PresenceProvider] Waiting for user ID...')
            return
        }

        const supabase = createClient()
        let retryCount = 0
        let isMounted = true
        let activeChannel: RealtimeChannel | null = null
        let connectionTimer: NodeJS.Timeout

        const connect = () => {
            if (!isMounted) return

            // Cleanup previous attempt
            if (activeChannel) {
                supabase.removeChannel(activeChannel)
            }

            console.log(`🔌 [PresenceProvider] Connecting... (Attempt ${retryCount + 1})`)

            // Create unique room for this session
            const room = supabase.channel(`live_session_${sessionId}`, {
                config: {
                    presence: {
                        key: user.id // Strict: Must use stable ID
                    }
                }
            })

            activeChannel = room

            // Timeout watchdog
            const TIMEOUT_MS = 10000
            connectionTimer = setTimeout(() => {
                if (isMounted && activeChannel === room) { // Only if still the same attempt
                    console.error(`❌ [PresenceProvider] Connection TIMED_OUT after ${TIMEOUT_MS}ms.`)
                    handleRetry()
                }
            }, TIMEOUT_MS)

            room.subscribe(async (status, err) => {
                if (!isMounted) return
                console.log(`🔌 [PresenceProvider] Channel Status: ${status}`, err ? err : '')

                if (status === 'SUBSCRIBED') {
                    console.log(`✅ [PresenceProvider] Subscribed to ${room.topic}`)
                    clearTimeout(connectionTimer)
                    setChannel(room)
                    retryCount = 0 // Reset retries on success
                } else if (status === 'CHANNEL_ERROR') {
                    console.error(`❌ [PresenceProvider] Fatal Channel Error`)
                    clearTimeout(connectionTimer)
                    handleRetry()
                } else if (status === 'CLOSED') {
                    console.log('🔒 [PresenceProvider] Channel Closed')
                }
            })
        }

        const handleRetry = () => {
            if (!isMounted) return
            if (retryCount >= 5) {
                console.error('💀 [PresenceProvider] Max retries reached. Giving up.')
                return
            }

            const backoff = Math.min(1000 * Math.pow(2, retryCount), 10000)
            console.log(`🔄 [PresenceProvider] Retrying in ${backoff}ms...`)
            retryCount++

            // Clean slate
            setChannel(null)

            setTimeout(connect, backoff)
        }

        // Start connection
        connect()

        return () => {
            isMounted = false
            clearTimeout(connectionTimer)
            if (activeChannel) {
                console.log('🧹 [PresenceProvider] Unmounting - Cleaning up channel')
                supabase.removeChannel(activeChannel)
            }
        }
    }, [sessionId, user?.id])

    return <>{children(channel)}</>
}
