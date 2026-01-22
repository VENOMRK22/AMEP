'use server'

import { CURRICULUM_DATA } from '@/lib/curriculum-store'

// Use local curriculum data store for fast performance - no database calls needed

export async function getStandards() {
    // Return standards directly from the local store
    return CURRICULUM_DATA.standards.map((name, index) => ({
        id: index + 1,
        name: name
    }))
}

export async function getSubjects(standardName: string, medium?: string) {
    // Get subjects from the local store based on standard and medium
    // @ts-ignore
    const subjectsForStd = CURRICULUM_DATA.subjects[standardName]
    if (!subjectsForStd) return []

    const mediumKey = medium?.toLowerCase() || 'english'
    // @ts-ignore
    const subjects = subjectsForStd[mediumKey] || []

    return subjects.map((subj: any, index: number) => ({
        id: index + 1,
        name: subj.name
    }))
}

export async function getLessons(standardName: string, medium: string, subjectName: string) {
    // Get lessons from the local store
    // @ts-ignore
    const subjectsForStd = CURRICULUM_DATA.subjects[standardName]
    if (!subjectsForStd) return []

    const mediumKey = medium?.toLowerCase() || 'english'
    // @ts-ignore
    const subjects = subjectsForStd[mediumKey] || []

    const subject = subjects.find((s: any) => s.name === subjectName)
    if (!subject || !subject.lessons) return []

    return subject.lessons.map((lessonName: string, index: number) => ({
        id: index + 1,
        name: lessonName
    }))
}

// No more slow seeding function - data comes from local store
export async function ensureCurriculumSeeded() {
    // No-op - curriculum data is loaded from local store
    return true
}
