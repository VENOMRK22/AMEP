
'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { headers } from 'next/headers'

export async function login(formData: FormData) {
    const supabase = await createClient()
    const email = formData.get('email') as string
    const password = formData.get('password') as string

    const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
    })

    if (error) {
        return { error: error.message }
    }

    revalidatePath('/', 'layout')
    redirect('/dashboard')
}

export async function signup(formData: FormData) {
    const supabase = await createClient()

    const email = formData.get('email') as string
    const password = formData.get('password') as string
    const fullName = formData.get('fullName') as string
    const role = formData.get('role') as string
    const secretKey = formData.get('secretKey') as string

    // 1. Role Verification
    if (role === 'teacher') {
        const schoolSecret = process.env.NEXT_PUBLIC_SCHOOL_SECRET_KEY
        if (!schoolSecret) {
            return { error: 'Server configuration error: Missing Secret Key' }
        }
        if (secretKey !== schoolSecret) {
            return { error: 'Invalid School Secret Key. Access denied.' }
        }
    }

    // 2. Create User
    const origin = (await headers()).get('origin')

    const { error, data } = await supabase.auth.signUp({
        email,
        password,
        options: {
            data: {
                full_name: fullName,
                role: role,
            },
            // Create a profile trigger handles the 'profiles' table insertion
            // so we just metadata here
        },
    })

    if (error) {
        return { error: error.message }
    }

    // 3. Handle immediate session (if auto-confirm is on)
    // or return success to show "Check email" message
    // For this MVP, assuming auto-confirm or manual confirm logic. 
    // We'll return success message.

    if (data.session) {
        revalidatePath('/', 'layout')
        redirect('/onboarding')
    }

    return { success: 'Check your email to verify your account.' }
}

export async function signout() {
    const supabase = await createClient()
    await supabase.auth.signOut()
    revalidatePath('/', 'layout')
    redirect('/login')
}
