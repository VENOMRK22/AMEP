
'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function completeOnboarding(formData: FormData) {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return { error: 'Unauthorized' }
    }

    const role = formData.get('role') as string

    const updates: any = {
        is_onboarded: true,
    }

    if (role === 'student') {
        updates.standard = formData.get('standard')
        updates.division = formData.get('division')
        updates.medium = formData.get('medium')
        updates.roll_number = formData.get('rollNumber')
        updates.contact_number = formData.get('contactNumber')
    } else if (role === 'teacher') {
        if (formData.get('subjects')) {
            try {
                updates.teaching_subjects = JSON.parse(formData.get('subjects') as string)
            } catch {
                updates.teaching_subjects = []
            }
        }

        if (formData.get('classes')) {
            try {
                updates.teaching_standards = JSON.parse(formData.get('classes') as string)
            } catch {
                updates.teaching_standards = []
            }
        }
    }

    const { error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', user.id)

    if (error) {
        return { error: error.message }
    }

    revalidatePath('/', 'layout')
    revalidatePath('/dashboard', 'page')
    redirect('/dashboard')
}
