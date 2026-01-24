
import { createBrowserClient } from '@supabase/ssr'

let client: ReturnType<typeof createBrowserClient> | null = null

export const createClient = () => {
    if (!client) {
        console.log('🆕 [Supabase] Creating Singleton Client')
        client = createBrowserClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
        )
    } else {
        // console.log('♻️ [Supabase] Reusing Singleton Client')
    }
    return client
}
