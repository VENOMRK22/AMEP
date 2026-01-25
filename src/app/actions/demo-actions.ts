'use server'

import { createClient } from '@supabase/supabase-js'
import { createClient as createServerClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'

const getSupabaseAdmin = () => {
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
    if (!serviceRoleKey) return null

    return createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        serviceRoleKey,
        {
            auth: {
                autoRefreshToken: false,
                persistSession: false
            }
        }
    )
}

export async function loginAsDemoParent() {
    const admin = getSupabaseAdmin()
    if (!admin) return { error: 'Service Role Key missing' }

    const email = 'parent@demo.com'
    const password = 'password123'

    let parentUserId: string | undefined

    // 1. Check/Create User
    const { data: createdUser, error: createError } = await admin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { role: 'parent', full_name: 'Demo Parent' }
    })

    if (createdUser?.user) {
        parentUserId = createdUser.user.id
        // Create Profile
        await admin.from('profiles').upsert({
            id: parentUserId,
            full_name: 'Demo Parent',
            role: 'parent',
            is_onboarded: true
        })
    } else if (createError?.message?.includes('already registered')) {
        // User exists, find ID via profiles
        const { data: existingProfile } = await admin
            .from('profiles')
            .select('id')
            .eq('role', 'parent')

        // Ensure existing demo parent is marked as onboarded
        if (existingProfile && existingProfile.length > 0) {
            await admin.from('profiles').update({ is_onboarded: true }).eq('id', existingProfile[0].id)
            parentUserId = existingProfile[0].id
        } else {
            // Fallback if profile missing but auth user exists (tricky without listUsers by email)
            // We'll try listing users as last resort
            const { data: search } = await admin.auth.admin.listUsers()
            const found = search.users.find(u => u.email === email)
            if (found) parentUserId = found.id
        }
    }

    if (!parentUserId) return { error: 'Could not locate or create demo parent' }

    // 2. Ensure Link Exists
    const { data: student } = await admin
        .from('profiles')
        .select('id')
        .eq('role', 'student')
        .limit(1)
        .single()

    if (student) {
        // Link them
        await admin.from('parent_student_links').upsert({
            parent_id: parentUserId,
            student_id: student.id
        }, { onConflict: 'parent_id, student_id' })
    }

    // 3. Sign In
    const supabase = await createServerClient()
    const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password
    })

    if (signInError) return { error: signInError.message }

    revalidatePath('/', 'layout')
    redirect('/dashboard')
}
