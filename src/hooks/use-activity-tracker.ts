import { useEffect, useState, useRef, useCallback } from 'react'
import { RealtimeChannel } from '@supabase/supabase-js'
import { updateSentiment, sendHeartbeat } from '@/app/dashboard/live-sessions/actions'

// PART 1: Strict Implementation of "Student Watchdog"
export type PresenceStatus = 'ONLINE' | 'IDLE' | 'AWAY'

interface UseActivityTrackerProps {
    channel: RealtimeChannel | null
    userId: string
    fullName: string
    sessionId: string
}

export function useActivityTracker({ channel, userId, fullName, sessionId }: UseActivityTrackerProps) {
    const [status, setStatus] = useState<PresenceStatus>('ONLINE')

    // Timer Refs
    const idleTimerRef = useRef<NodeJS.Timeout | null>(null)
    const throttleTimerRef = useRef<NodeJS.Timeout | null>(null)
    const lastTrackTimeRef = useRef<number>(0)

    const IDLE_THRESHOLD = 60000 // 60 seconds
    const THROTTLE_MS = 2000 // 2 seconds

    // Helper to map Presence Status to Legacy Pulse Colors (for DB compatibility)
    const getLegacyColor = (s: PresenceStatus) => {
        if (s === 'ONLINE') return 'green'
        if (s === 'IDLE') return 'yellow'
        return 'red' // AWAY
    }

    // Throttled Tracker Logic
    const trackPresence = useCallback((currentStatus: PresenceStatus) => {
        if (!channel) {
            console.log('⚠️ [Tracker] No channel to track')
            return
        }
        if (channel.state !== 'joined') {
            console.log(`⚠️ [Tracker] Channel not joined yet (${channel.state})`)
            return
        }

        const now = Date.now()
        const timeSinceLast = now - lastTrackTimeRef.current

        // If enough time passed, send immediately
        if (timeSinceLast >= THROTTLE_MS) {
            console.log(`📡 [Tracker] Sending Immediate Update: ${currentStatus}`)
            channel.track({
                user_id: userId,
                full_name: fullName,
                status: currentStatus,
                online_at: new Date().toISOString()
            }).then(res => {
                if (res === 'ok') console.log('✅ [Tracker] Track success')
                else console.log('❌ [Tracker] Track failed', res)
            })
            lastTrackTimeRef.current = now
            // Clear any pending throttled call
            if (throttleTimerRef.current) clearTimeout(throttleTimerRef.current)
        } else {
            // Otherwise, schedule it for the end of the window
            if (!throttleTimerRef.current) {
                console.log(`⏳ [Tracker] Throttling update for ${THROTTLE_MS - timeSinceLast}ms`)
                throttleTimerRef.current = setTimeout(() => {
                    console.log(`📡 [Tracker] Sending Delayed Update: ${currentStatus}`)
                    channel.track({
                        user_id: userId,
                        full_name: fullName,
                        status: currentStatus,
                        online_at: new Date().toISOString()
                    })
                    lastTrackTimeRef.current = Date.now()
                    throttleTimerRef.current = null
                }, THROTTLE_MS - timeSinceLast)
            }
        }
    }, [channel, userId, fullName])

    // Main Update Logic
    const updateStatus = useCallback(async (newStatus: PresenceStatus) => {
        setStatus(newStatus)

        // 1. Sync to Presence (throttled)
        trackPresence(newStatus)

        // 2. Legacy Pulse DB Updates (Keep this to not break the Speedometer)
        try {
            const legacyColor = getLegacyColor(newStatus)

            // SPECIAL HANDLING FOR "AWAY" (Minimize) - Keepalive Fetch
            if (newStatus === 'AWAY') {
                await fetch('/api/live-session/signal', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        sessionId,
                        status: null,
                        isFocused: false
                    }),
                    keepalive: true
                })
                return
            }

            // Standard DB Updates for ONLINE/IDLE
            const promises = []

            // If IDLE, update sentiment to Yellow (as per existing logic preference)
            // If coming back ONLINE, we generally don't force 'green' sentiment unless we want to reset it?
            // Existing logic: "If (status !== 'green') setStatus('green')" -> implies we *do* reset sentiment?
            // Let's stick to safe side: Only update sentiment if it's a major state change?
            // Actually, `updateSentiment` updates the DB 'sentiment' column.
            // If I go IDLE -> Yellow. If I wake up -> Green.
            // Yes, let's sync strictly.
            promises.push(updateSentiment(sessionId, legacyColor as any))

            // Heartbeat Logic
            // We know it is focused here because we returned early if AWAY
            const isFocused = true
            promises.push(sendHeartbeat(sessionId, isFocused))

            await Promise.all(promises)
        } catch (err) {
            console.error('Failed to sync Pulse DB', err)
        }

    }, [trackPresence, sessionId])

    // Refs for event listeners to avoid stale closures without full rebinds
    const statusRef = useRef(status)
    useEffect(() => { statusRef.current = status }, [status])

    useEffect(() => {
        // 1. Visibility Listener
        const handleVisibilityChange = () => {
            if (document.visibilityState === 'hidden') {
                updateStatus('AWAY')
            } else {
                updateStatus('ONLINE')
                restartIdleTimer()
            }
        }

        // 2. Activity Listener (Mouse/Key)
        const handleActivity = () => {
            if (document.hidden) return

            restartIdleTimer()

            // If we were IDLE, wake up to ONLINE
            if (statusRef.current === 'IDLE') {
                updateStatus('ONLINE')
            }
        }

        const restartIdleTimer = () => {
            if (idleTimerRef.current) clearTimeout(idleTimerRef.current)
            idleTimerRef.current = setTimeout(() => {
                // Only go IDLE if we are still visible
                if (document.visibilityState === 'visible') {
                    updateStatus('IDLE')
                }
            }, IDLE_THRESHOLD)
        }

        document.addEventListener('visibilitychange', handleVisibilityChange)
        window.addEventListener('mousemove', handleActivity)
        window.addEventListener('keydown', handleActivity)

        // Initial Start
        restartIdleTimer()

        return () => {
            if (idleTimerRef.current) clearTimeout(idleTimerRef.current)
            if (throttleTimerRef.current) clearTimeout(throttleTimerRef.current)
            document.removeEventListener('visibilitychange', handleVisibilityChange)
            window.removeEventListener('mousemove', handleActivity)
            window.removeEventListener('keydown', handleActivity)
        }
    }, [updateStatus])

    // Periodic Heartbeat (Pulse DB) - Every 30s
    // Also re-sync presence just in case?
    useEffect(() => {
        const interval = setInterval(() => {
            // Heartbeat
            const current = statusRef.current
            const isFocused = current !== 'AWAY'
            sendHeartbeat(sessionId, isFocused).catch(console.error)

            // Re-broadcast presence (Debounce handles spam, but good to keep alive)
            trackPresence(current)
        }, 30000)
        return () => clearInterval(interval)
    }, [sessionId, trackPresence])

    // Fix: Trigger initial presence tracking when channel connects
    useEffect(() => {
        if (channel && channel.state === 'joined') {
            trackPresence(status)
        }
    }, [channel, status, trackPresence])

    return status
}
