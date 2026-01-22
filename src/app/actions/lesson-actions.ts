
'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export type ResourceType = 'drive' | 'youtube' | 'pdf' | 'text'

export async function addLessonResource(formData: FormData) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return { error: 'Unauthorized' }
    }

    const lessonId = parseInt(formData.get('lessonId') as string)
    const classId = formData.get('classId') as string
    const resourceType = formData.get('resourceType') as ResourceType
    const title = formData.get('title') as string
    const content = formData.get('content') as string
    const filePath = formData.get('filePath') as string
    const fileName = formData.get('fileName') as string

    if (!lessonId || !classId || !resourceType || !title) {
        return { error: 'Missing required fields' }
    }

    // Verify user is a teacher in this class
    const { data: membership } = await supabase
        .from('class_members')
        .select('role')
        .eq('class_id', classId)
        .eq('user_id', user.id)
        .eq('status', 'active')
        .single()

    if (!membership || !['owner', 'teacher'].includes(membership.role)) {
        return { error: 'Only teachers can add resources' }
    }

    // Get next sequence number
    const { data: lastResource } = await supabase
        .from('lesson_resources')
        .select('sequence')
        .eq('lesson_id', lessonId)
        .eq('class_id', classId)
        .order('sequence', { ascending: false })
        .limit(1)
        .single()

    const nextSequence = (lastResource?.sequence || 0) + 1

    const { data, error } = await supabase
        .from('lesson_resources')
        .insert({
            lesson_id: lessonId,
            class_id: classId,
            created_by: user.id,
            resource_type: resourceType,
            title,
            content,
            file_path: filePath || null,
            file_name: fileName || null,
            sequence: nextSequence
        })
        .select()
        .single()

    if (error) {
        return { error: error.message }
    }

    revalidatePath(`/dashboard/classes/${classId}`)
    return { success: true, resource: data }
}

export async function updateLessonResource(resourceId: string, formData: FormData) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return { error: 'Unauthorized' }
    }

    const title = formData.get('title') as string
    const content = formData.get('content') as string
    const filePath = formData.get('filePath') as string
    const fileName = formData.get('fileName') as string

    // Get resource to verify ownership
    const { data: resource } = await supabase
        .from('lesson_resources')
        .select('class_id, created_by')
        .eq('id', resourceId)
        .single()

    if (!resource) {
        return { error: 'Resource not found' }
    }

    if (resource.created_by !== user.id) {
        return { error: 'You can only edit your own resources' }
    }

    const updateData: any = {
        title,
        content,
        updated_at: new Date().toISOString()
    }

    if (filePath) updateData.file_path = filePath
    if (fileName) updateData.file_name = fileName

    const { error } = await supabase
        .from('lesson_resources')
        .update(updateData)
        .eq('id', resourceId)

    if (error) {
        return { error: error.message }
    }

    revalidatePath(`/dashboard/classes/${resource.class_id}`)
    return { success: true }
}

export async function deleteLessonResource(resourceId: string) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return { error: 'Unauthorized' }
    }

    // Get resource
    const { data: resource } = await supabase
        .from('lesson_resources')
        .select('class_id, created_by, file_path')
        .eq('id', resourceId)
        .single()

    if (!resource) {
        return { error: 'Resource not found' }
    }

    // Check if user is creator or class owner
    const { data: classData } = await supabase
        .from('classes')
        .select('created_by')
        .eq('id', resource.class_id)
        .single()

    if (resource.created_by !== user.id && classData?.created_by !== user.id) {
        return { error: 'You cannot delete this resource' }
    }

    // Delete file from storage if exists
    if (resource.file_path) {
        await supabase.storage
            .from('lesson-files')
            .remove([resource.file_path])
    }

    const { error } = await supabase
        .from('lesson_resources')
        .delete()
        .eq('id', resourceId)

    if (error) {
        return { error: error.message }
    }

    revalidatePath(`/dashboard/classes/${resource.class_id}`)
    return { success: true }
}

export async function getLessonResources(lessonId: number, classId: string) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return { error: 'Unauthorized', resources: [] }
    }

    const { data: resources, error } = await supabase
        .from('lesson_resources')
        .select(`
            id,
            resource_type,
            title,
            content,
            file_path,
            file_name,
            sequence,
            created_at,
            created_by,
            profiles (
                full_name
            )
        `)
        .eq('lesson_id', lessonId)
        .eq('class_id', classId)
        .order('sequence', { ascending: true })

    if (error) {
        return { error: error.message, resources: [] }
    }

    return { resources: resources || [] }
}

export async function uploadLessonFile(formData: FormData) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return { error: 'Unauthorized' }
    }

    const file = formData.get('file') as File
    const classId = formData.get('classId') as string
    const lessonId = formData.get('lessonId') as string

    if (!file || !classId || !lessonId) {
        return { error: 'Missing file or identifiers' }
    }

    // Create unique file path
    const fileExt = file.name.split('.').pop()
    const filePath = `${classId}/${lessonId}/${Date.now()}.${fileExt}`

    const { data, error } = await supabase.storage
        .from('lesson-files')
        .upload(filePath, file, {
            cacheControl: '3600',
            upsert: false
        })

    if (error) {
        return { error: error.message }
    }

    return {
        success: true,
        filePath: data.path,
        fileName: file.name
    }
}

export async function getFileUrl(filePath: string) {
    const supabase = await createClient()

    const { data } = await supabase.storage
        .from('lesson-files')
        .createSignedUrl(filePath, 3600) // 1 hour expiry

    return data?.signedUrl || null
}
