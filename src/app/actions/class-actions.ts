
'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

// Generate 6-digit alphanumeric code
function generateJoinCode(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789' // Removed confusing chars like 0,O,1,I
    let code = ''
    for (let i = 0; i < 6; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    return code
}

export async function createClass(formData: FormData) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return { error: 'Unauthorized' }
    }

    const name = formData.get('name') as string
    const standard = formData.get('standard') as string
    const medium = formData.get('medium') as string

    if (!name || !standard || !medium) {
        return { error: 'All fields are required' }
    }

    // Generate unique join code
    let joinCode = generateJoinCode()
    let attempts = 0
    while (attempts < 10) {
        const { data: existing } = await supabase
            .from('classes')
            .select('id')
            .eq('join_code', joinCode)
            .single()

        if (!existing) break
        joinCode = generateJoinCode()
        attempts++
    }

    // Create class
    const { data: newClass, error: classError } = await supabase
        .from('classes')
        .insert({
            name,
            standard,
            medium: medium.toLowerCase(),
            join_code: joinCode,
            created_by: user.id
        })
        .select()
        .single()

    if (classError) {
        return { error: classError.message }
    }

    // Add creator as owner
    const { error: memberError } = await supabase
        .from('class_members')
        .insert({
            class_id: newClass.id,
            user_id: user.id,
            role: 'owner',
            status: 'active'
        })

    if (memberError) {
        return { error: memberError.message }
    }

    // Auto-seed mock students for demo
    await seedMockStudents(supabase, newClass.id, name, standard)

    revalidatePath('/dashboard/classes')
    return { success: true, classId: newClass.id, joinCode }
}

// Mock Indian student names for demo purposes
const MOCK_STUDENT_NAMES = [
    'Aarav Sharma', 'Aditi Patel', 'Arjun Singh', 'Ananya Gupta', 'Aditya Kumar',
    'Diya Mehta', 'Ishaan Verma', 'Kavya Reddy', 'Krishna Nair', 'Meera Joshi',
    'Neha Agarwal', 'Pranav Desai', 'Priya Iyer', 'Raj Malhotra', 'Riya Kapoor',
    'Rohan Pillai', 'Saanvi Shah', 'Siddharth Das', 'Tanvi Bhat', 'Varun Menon',
    'Vivaan Rao', 'Zara Khan', 'Aisha Ahmed', 'Arnav Bose', 'Avni Choudhury',
    'Dhruv Saxena', 'Eshaan Mathur', 'Gauri Pandey', 'Harsh Tiwari', 'Ira Mukherjee',
    'Kabir Ghosh', 'Lavanya Sinha', 'Manan Bhatt', 'Navya Goyal', 'Ojas Banerjee'
]

async function seedMockStudents(supabase: any, classId: string, className: string, standard: string) {
    // Random count between 20-30
    const studentCount = 20 + Math.floor(Math.random() * 11)
    const rollPrefix = className.replace(/\s/g, '').substring(0, 3).toUpperCase()

    // Shuffle names for variety
    const shuffledNames = [...MOCK_STUDENT_NAMES].sort(() => Math.random() - 0.5)

    for (let i = 0; i < studentCount; i++) {
        const studentId = crypto.randomUUID()
        const name = shuffledNames[i % shuffledNames.length]

        // Create profile
        const { error: profileError } = await supabase.from('profiles').insert({
            id: studentId,
            full_name: name,
            role: 'student',
            is_onboarded: true,
            roll_number: `${rollPrefix}-${String(i + 1).padStart(3, '0')}`,
            standard: standard
        })

        if (profileError) {
            console.error('Error seeding profile:', profileError)
            continue
        }

        // Add to class
        const { error: memberError } = await supabase.from('class_members').insert({
            class_id: classId,
            user_id: studentId,
            role: 'student',
            roll_number: i + 1,
            status: 'active'
        })

        if (memberError) {
            console.error('Error adding mock student to class:', memberError)
        }
    }
}

export async function joinClassAsStudent(formData: FormData) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return { error: 'Unauthorized' }
    }

    const joinCode = (formData.get('joinCode') as string)?.toUpperCase()
    const rollNumber = parseInt(formData.get('rollNumber') as string)

    if (!joinCode || !rollNumber) {
        return { error: 'Join code and roll number are required' }
    }

    // Find class by code
    const { data: classData, error: classError } = await supabase
        .from('classes')
        .select('id, name')
        .eq('join_code', joinCode)
        .single()

    if (classError || !classData) {
        return { error: 'Invalid join code' }
    }

    // Check if student is already in ANY active class (students can only join one class)
    const { data: existingMembership } = await supabase
        .from('class_members')
        .select('id, class_id, classes(name)')
        .eq('user_id', user.id)
        .eq('role', 'student')
        .eq('status', 'active')
        .single()

    if (existingMembership) {
        const currentClassName = existingMembership.classes?.name ?? 'another class'
        return { error: `You are already a student in "${currentClassName}". Students can only be in one class at a time. Please leave your current class first.` }
    }

    // Check if already a member of THIS class (with any status)
    const { data: existing } = await supabase
        .from('class_members')
        .select('id')
        .eq('class_id', classData.id)
        .eq('user_id', user.id)
        .single()

    if (existing) {
        return { error: 'You are already a member of this class' }
    }

    // Check if roll number is taken
    const { data: rollExists } = await supabase
        .from('class_members')
        .select('id')
        .eq('class_id', classData.id)
        .eq('roll_number', rollNumber)
        .single()

    if (rollExists) {
        return { error: 'This roll number is already taken in this class' }
    }

    // Join class
    const { error: joinError } = await supabase
        .from('class_members')
        .insert({
            class_id: classData.id,
            user_id: user.id,
            role: 'student',
            roll_number: rollNumber,
            status: 'active'
        })

    if (joinError) {
        return { error: joinError.message }
    }

    revalidatePath('/dashboard/classes')
    return { success: true }
}

export async function joinClassAsTeacher(formData: FormData) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return { error: 'Unauthorized' }
    }

    const joinCode = (formData.get('joinCode') as string)?.toUpperCase()
    const subject = formData.get('subject') as string

    if (!joinCode || !subject) {
        return { error: 'Join code and subject are required' }
    }

    // Find class by code
    const { data: classData, error: classError } = await supabase
        .from('classes')
        .select('id')
        .eq('join_code', joinCode)
        .single()

    if (classError || !classData) {
        return { error: 'Invalid join code' }
    }

    // Check if already a member
    const { data: existing } = await supabase
        .from('class_members')
        .select('id, status')
        .eq('class_id', classData.id)
        .eq('user_id', user.id)
        .single()

    if (existing) {
        if (existing.status === 'pending') {
            return { error: 'Your request is still pending approval' }
        }
        return { error: 'You are already a member of this class' }
    }

    // Request to join (pending approval)
    const { error: joinError } = await supabase
        .from('class_members')
        .insert({
            class_id: classData.id,
            user_id: user.id,
            role: 'teacher',
            subject,
            status: 'pending'
        })

    if (joinError) {
        return { error: joinError.message }
    }

    revalidatePath('/dashboard/classes')
    revalidatePath(`/dashboard/classes/${classData.id}`)
    return { success: true, pending: true }
}

export async function approveTeacher(memberId: string) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return { error: 'Unauthorized' }
    }

    // Verify current user is owner of the class
    const { data: member } = await supabase
        .from('class_members')
        .select('class_id, classes!inner(created_by)')
        .eq('id', memberId)
        .single()

    if (!member || !member.classes || typeof member.classes !== 'object' || member.classes.created_by !== user.id) {
        return { error: 'Only class owner can approve teachers' }
    }

    const { error } = await supabase
        .from('class_members')
        .update({ status: 'active' })
        .eq('id', memberId)

    if (error) {
        return { error: error.message }
    }

    revalidatePath('/dashboard/classes')
    return { success: true }
}

export async function rejectTeacher(memberId: string) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return { error: 'Unauthorized' }
    }

    // Verify current user is owner
    const { data: member } = await supabase
        .from('class_members')
        .select('class_id, classes!inner(created_by)')
        .eq('id', memberId)
        .single()

    if (!member || !member.classes || typeof member.classes !== 'object' || member.classes.created_by !== user.id) {
        return { error: 'Only class owner can reject teachers' }
    }

    const { error } = await supabase
        .from('class_members')
        .delete()
        .eq('id', memberId)

    if (error) {
        return { error: error.message }
    }

    revalidatePath('/dashboard/classes')
    return { success: true }
}

export async function getMyClasses() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return { error: 'Unauthorized', classes: [] }
    }

    const { data: classes, error } = await supabase
        .from('class_members')
        .select(`
            role,
            status,
            classes (
                id,
                name,
                standard,
                medium,
                join_code,
                created_by,
                created_at
            )
        `)
        .eq('user_id', user.id)
        .eq('status', 'active')

    if (error) {
        return { error: error.message, classes: [] }
    }

    return { classes: classes?.map(c => ({ ...c.classes, myRole: c.role })) || [] }
}

export async function getClassDetails(classId: string) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return { error: 'Unauthorized' }
    }

    // Get class info
    const { data: classData, error: classError } = await supabase
        .from('classes')
        .select('*')
        .eq('id', classId)
        .single()

    if (classError) {
        return { error: 'Class not found' }
    }

    // Get members
    const { data: members } = await supabase
        .from('class_members')
        .select(`
            id,
            role,
            subject,
            roll_number,
            status,
            joined_at,
            profiles (
                id,
                full_name
            )
        `)
        .eq('class_id', classId)
        .order('roll_number', { ascending: true, nullsFirst: false })

    // Check if current user is owner
    const isOwner = classData.created_by === user.id

    // Get pending requests (for owner)
    const pendingRequests = isOwner
        ? members?.filter(m => m.status === 'pending')
        : []

    // Get active members
    const activeMembers = members?.filter(m => m.status === 'active') || []
    const students = activeMembers.filter(m => m.role === 'student')
    const teachers = activeMembers.filter(m => m.role === 'teacher' || m.role === 'owner')

    return {
        classData,
        students,
        teachers,
        pendingRequests,
        isOwner
    }
}
