import { useEffect } from 'react'
import { createClient } from "@/lib/supabase/client"

/**
 * Hook to subscribe to real-time changes in a Supabase table
 * 
 * @param table - The table to subscribe to
 * @param filter - Optional filter string (e.g., 'room_id=eq.123')
 * @param onInsert - Callback for new records
 * @param onUpdate - Callback for updated records
 * @param onDelete - Callback for deleted records
 */
export function useRealtimeSubscription<T>(
    table: string,
    filter?: string,
    onInsert?: (record: T) => void,
    onUpdate?: (record: T) => void,
    onDelete?: (record: T) => void
) {
    const supabase = createClient()

    useEffect(() => {
        console.log(`[Realtime] Subscribing to ${table} with filter: ${filter || 'none'}`)

        const channel = supabase
            .channel(`realtime-${table}-${filter || 'all'}`)
            .on('postgres_changes', {
                event: '*',
                schema: 'public',
                table,
                filter
            }, (payload) => {
                if (payload.eventType === 'INSERT' && onInsert) {
                    onInsert(payload.new as T)
                } else if (payload.eventType === 'UPDATE' && onUpdate) {
                    onUpdate(payload.new as T)
                } else if (payload.eventType === 'DELETE' && onDelete) {
                    onDelete(payload.old as T)
                }
            })
            .subscribe((status) => {
                console.log(`[Realtime] Subscription status for ${table}:`, status)
            })

        return () => {
            console.log(`[Realtime] Unsubscribing from ${table}`)
            supabase.removeChannel(channel)
        }
    }, [table, filter, onInsert, onUpdate, onDelete]) // Dependencies
}
