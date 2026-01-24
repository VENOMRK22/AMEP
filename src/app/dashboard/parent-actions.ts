'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function linkStudent(formData: FormData) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return { error: 'Not authenticated' }
    }

    const code = formData.get('code') as string
    if (!code || code.length < 6) {
        return { error: 'Invalid code format' }
    }

    // 1. Find student by code
    const { data: student, error: searchError } = await supabase
        .from('profiles')
        .select('id, full_name')
        .eq('parent_code', code.toUpperCase())
        .single() // Use single to ensure exact match

    if (searchError || !student) {
        console.error('Link Student Error:', searchError)
        return { error: 'No student found with this connection code.' }
    }

    // 2. Check if already linked
    const { data: existingLink } = await supabase
        .from('parent_student_links')
        .select('id')
        .eq('parent_id', user.id)
        .eq('student_id', student.id)
        .maybeSingle()

    if (existingLink) {
        return { error: 'Student is already linked to your account.' }
    }

    // 3. Create Link
    const { error: linkError } = await supabase
        .from('parent_student_links')
        .insert({
            parent_id: user.id,
            student_id: student.id
        })

    if (linkError) {
        console.error('Link Creation Error:', linkError)
        return { error: 'Failed to create link. Please try again.' }
    }

    revalidatePath('/dashboard')
    return { success: `Successfully linked to ${student.full_name}!` }
}
