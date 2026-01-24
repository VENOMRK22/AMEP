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
    const parentCode = formData.get('parentCode') as string

    // 0. Parent Code Validation (Pre-Check)
    if (role === 'parent') {
        if (!parentCode) {
            return { error: 'Parent Code is required' }
        }

        // Verify code using RPC (safe for anon)
        const { data: studentData, error: verifyError } = await supabase.rpc('verify_parent_code', { p_code: parentCode.toUpperCase() })

        // RPC returns an array
        if (verifyError || !studentData || studentData.length === 0) {
            console.error("Code verification failed:", verifyError)
            return { error: 'Invalid Parent Connection Code' }
        }
    }

    // 1. Role Verification (Teacher)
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
                connection_code: role === 'parent' ? parentCode.toUpperCase() : null
            },
        },
    })

    if (error) {
        return { error: error.message }
    }

    // Linking is now handled by the database trigger 'handle_new_user' using the connection_code metadata

    // 4. Handle immediate session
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
