'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function generateParentCode() {
    const supabase = await createClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
        return { success: false, error: 'Unauthorized' }
    }

    // Check for existing code first
    const { data: profile } = await supabase
        .from('profiles')
        .select('parent_code')
        .eq('id', user.id)
        .single()

    if (profile?.parent_code) {
        return { success: true, code: profile.parent_code }
    }

    // Generate a code if none exists
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
    let code = ''
    for (let i = 0; i < 6; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length))
    }

    // Update profile
    const { error: updateError } = await supabase
        .from('profiles')
        .update({ parent_code: code })
        .eq('id', user.id)

    if (updateError) {
        console.error('Error generating parent code:', updateError)
        return { success: false, error: 'Failed to generate code' }
    }

    revalidatePath('/dashboard/profile')
    return { success: true, code }
}
