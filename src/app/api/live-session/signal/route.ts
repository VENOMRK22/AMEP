import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
    try {
        const { sessionId, status, isFocused } = await request.json()
        const supabase = await createClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        // We do ONE consolidated update here to be efficient
        const updates: any = {
            session_id: sessionId,
            user_id: user.id,
            last_heartbeat_at: new Date().toISOString()
        }

        if (status) {
            // If status is provided, we update sentiment (if applicable)
            // Note: Logic allows updating sentiment OR just heartbeat
            // But typically for "minimize" (RED) we might NOT want to overwrite "Sentiment"
            // Wait, the hook sends 'red' when minimized. 
            // But we previously decided minimizing shouldn't overwrite sentiment if it's green?
            // Let's look at use-activity-tracker.ts again.
            // Line 37: if (forceSentimentUpdate && newStatus !== 'red')
            // Ah! usage in visibilityChange: sendUpdate('red', false, false) -> forceSentiment=false.
            // So updateSentiment is NOT called when formatting 'red'.
            // ONLY sendHeartbeat is called with isFocused=false.

            // So we only need to update is_focused/heartbeat here?
            // Re-reading logic.
        }

        // Re-evaluating the "Red" logic in useActions.
        // In use-activity-tracker.ts:
        // sendUpdate('red', false, false) -> forceSentimentUpdate is FALSE.
        // So logic:
        //  if (forceSentimentUpdate && newStatus !== 'red') -> push(updateSentiment) -> SKIPPED
        //  isFocused = newStatus !== 'red' -> FALSE
        //  push(sendHeartbeat(sessionId, isFocused)) -> CALLED

        // So effectively, maximizing sends: Heartbeat(isFocused=true) (and updateSentiment if manual, but here it's auto??)
        // Wait, line 63: sendUpdate('green', false, false) -> Heartbeat(true). Sentiment NOT updated.

        // So the API route just needs to handle Heartbeat + Focus update.

        updates.is_focused = isFocused

        const { error } = await supabase
            .from('live_session_signals')
            .upsert(updates, {
                onConflict: 'session_id,user_id'
            })

        if (error) throw error

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('Error in signal route:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}
