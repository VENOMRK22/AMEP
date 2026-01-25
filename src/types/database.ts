/**
 * Properly typed Supabase query result interfaces
 * Replace all `as any` casts with these types
 */

// Lesson with nested subjects and standards
export interface LessonWithSubject {
    id: number
    name: string
    description?: string | null
    subjects: {
        id: number
        name: string
        standards: {
            id: number
            name: string
        } | null
    } | null
}

// Class with creator info
export interface ClassWithDetails {
    id: string
    name: string
    created_by: string
    created_at: string
    updated_at?: string | null
}

// Mastery with lesson info
export interface MasteryWithLesson {
    id: string
    student_id: string
    lesson_id: number
    current_mastery_score: number
    decay_factor?: number
    days_since_practice?: number
    ghost_hunter_active?: boolean
    streak_count: number
    total_attempts: number
    last_practiced_at: string
    lessons: {
        id: number
        name: string
        subjects: {
            id: number
            name: string
        } | null
    } | null
}

// Profile with role
export interface ProfileData {
    id: string
    full_name: string | null
    email: string
    role: 'student' | 'teacher' | 'admin' | 'parent'
    avatar_url?: string | null
    created_at: string
}

// Homework with topic and profile
export interface HomeworkWithDetails {
    id: string
    student_id: string
    status: 'PENDING' | 'COMPLETED' | 'GRADED'
    score?: number | null
    created_at: string
    profiles: ProfileData | null
    lessons: {
        id: number
        name: string
    } | null
}

// Class membership with class details
export interface ClassMembership {
    id: string
    user_id: string
    class_id: string
    role: 'student' | 'teacher'
    created_at: string
    classes: ClassWithDetails | null
}

// Question with full details
export interface QuestionData {
    id: string
    lesson_id: number
    content: string
    options: string[]
    correct_answer: string
    explanation: string
    difficulty_level: number
    blooms_taxonomy: 'Recall' | 'Understand' | 'Apply' | 'Analyze' | 'Evaluate' | 'Create'
    source: string
    created_at: string
}

// Project team with members
export interface ProjectTeam {
    id: string
    project_id: string
    team_name: string
    created_at: string
}

// Homework set with questions
export interface HomeworkSet {
    id: string
    title: string
    description?: string | null
    lesson_id: number
    created_by: string
    created_at: string
}

// Student project with details
export interface StudentProject {
    id: string
    student_id: string
    project_id: string
    team_id?: string | null
    status: 'NOT_STARTED' | 'IN_PROGRESS' | 'SUBMITTED' | 'GRADED'
    submission_url?: string | null
    score?: number | null
    created_at: string
    classes: ClassWithDetails | null
}

// Type guard to check if object has subjects
export function hasSubjects(obj: any): obj is { subjects: { name: string; standards?: { name: string } } } {
    return obj && typeof obj === 'object' && 'subjects' in obj && obj.subjects !== null
}

// Type guard for lessons
export function hasLessons(obj: any): obj is { lessons: { name: string } } {
    return obj && typeof obj === 'object' && 'lessons' in obj && obj.lessons !== null
}

// Type guard for profiles
export function hasProfile(obj: any): obj is { profiles: ProfileData } {
    return obj && typeof obj === 'object' && 'profiles' in obj && obj.profiles !== null
}

// Type guard for classes
export function hasClasses(obj: any): obj is { classes: ClassWithDetails } {
    return obj && typeof obj === 'object' && 'classes' in obj && obj.classes !== null
}
