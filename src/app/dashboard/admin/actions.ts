'use server'

import { createClient } from '@supabase/supabase-js'
import { revalidatePath } from 'next/cache'

// Note: We use the SERVICE_ROLE key to manage auth users (delete).
// Standard client cannot delete other users from auth.users.
const supabaseAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
        auth: {
            autoRefreshToken: false,
            persistSession: false
        }
    }
)

export async function deleteUser(userId: string) {
    try {
        // 1. Delete from Auth (Cascades to public.profiles if set up, matching ID)
        const { error } = await supabaseAdmin.auth.admin.deleteUser(userId)

        if (error) {
            console.error('Error deleting user:', error)
            return { error: error.message }
        }

        revalidatePath('/dashboard/admin/users')
        return { success: true }
    } catch (err) {
        return { error: 'Failed to delete user' }
    }
}
