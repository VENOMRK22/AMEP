"use server"

import { createClient } from "@/lib/supabase/server"
import { Groq } from "groq-sdk"
import { revalidatePath } from "next/cache"
import type { LessonWithSubject, MasteryWithLesson, ProfileData } from "@/types/database"

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })

interface GeneratedQuestion {
    content: string
    options: string[]
    correct_answer: string
    explanation: string
}

/**
 * THE ADAPTIVE HOMEWORK GENERATOR
 * Implements the 60-30-10 Rule:
 * - 60% (6 questions): Current topic at student's mastery level
 * - 30% (3 questions): Review bucket (spaced repetition)
 * - 10% (1 question): Remedial bucket (prerequisite gaps)
 */
export async function generateAdaptiveHomework(studentId: string, lessonId: number) {
    const supabase = await createClient()

    // Get lesson details
    const { data: lesson } = await supabase
        .from('lessons')
        .select('id, name, subjects(name, standards(name))')
        .eq('id', lessonId)
        .single()

    if (!lesson) return { status: 'ERROR', message: 'Lesson not found' }

    // STEP 1: Analyze student's current mastery for the topic
    const { data: currentMastery } = await supabase
        .from('student_mastery')
        .select('current_mastery_score')
        .eq('student_id', studentId)
        .eq('lesson_id', lessonId)
        .single()

    const masteryScore = currentMastery?.current_mastery_score || 0

    // Determine difficulty based on mastery
    let currentDifficulty: 'easy' | 'medium' | 'hard' = 'easy'
    if (masteryScore >= 70) currentDifficulty = 'hard'
    else if (masteryScore >= 40) currentDifficulty = 'medium'

    // STEP 2: Find "Forgotten Topic" for Review Bucket (Ghost Hunter)
    const fourteenDaysAgo = new Date()
    fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14)

    const { data: forgottenTopics } = await supabase
        .from('student_mastery')
        .select('lesson_id, current_mastery_score, last_practiced_at, lessons(name)')
        .eq('student_id', studentId)
        .gt('current_mastery_score', 70)
        .lt('last_practiced_at', fourteenDaysAgo.toISOString())
        .order('last_practiced_at', { ascending: true })
        .limit(1)

    const reviewLesson = forgottenTopics?.[0] || null

    // STEP 3: Find prerequisite gaps (Gap Detector)
    // Check recent wrong answers in activity_logs
    const { data: recentErrors } = await supabase
        .from('activity_logs')
        .select('question_id, questions(lesson_id)')
        .eq('student_id', studentId)
        .eq('is_correct', false)
        .order('attempted_at', { ascending: false })
        .limit(10)

    // Find most frequent failed lesson
    const failedLessonCounts = new Map<number, number>()
    recentErrors?.forEach((e: any) => {
        const lid = e.questions?.lesson_id
        if (lid && lid !== lessonId) {
            failedLessonCounts.set(lid, (failedLessonCounts.get(lid) || 0) + 1)
        }
    })

    let remedialLessonId: number | null = null
    let maxErrors = 0
    failedLessonCounts.forEach((count, lid) => {
        if (count > maxErrors) {
            maxErrors = count
            remedialLessonId = lid
        }
    })

    // Get remedial lesson details if found
    let remedialLesson = null
    if (remedialLessonId) {
        const { data } = await supabase
            .from('lessons')
            .select('id, name, subjects(name, standards(name))')
            .eq('id', remedialLessonId)
            .single()
        remedialLesson = data
    }

    // STEP 4: Generate questions for each bucket
    console.log('[Homework] Generating adaptive homework...', {
        topic: lesson.name,
        mastery: masteryScore,
        difficulty: currentDifficulty,
        reviewTopic: reviewLesson ? reviewLesson.lessons?.name ?? 'None' : 'None',
        remedialTopic: remedialLesson?.name || 'None'
    })

    // Generate all questions
    const [currentQuestions, reviewQuestions, remedialQuestions] = await Promise.all([
        generateQuestionsForLesson(lesson, currentDifficulty, 6),
        reviewLesson
            ? generateQuestionsForLesson({
                id: reviewLesson.lesson_id,
                name: reviewLesson.lessons?.name ?? 'Unknown',
                subjects: lesson.subjects
            }, 'medium', 3)
            : generateQuestionsForLesson(lesson, currentDifficulty, 3), // Fallback to current topic
        remedialLesson
            ? generateQuestionsForLesson(remedialLesson, 'easy', 1)
            : generateQuestionsForLesson(lesson, 'easy', 1) // Fallback to current topic easy
    ])

    // STEP 5: Create homework set in database
    const { data: homeworkSet, error: setError } = await supabase
        .from('homework_sets')
        .insert({
            student_id: studentId,
            title: `Smart Practice: ${lesson.name}`,
            topic_lesson_id: lessonId,
            review_lesson_id: reviewLesson?.lesson_id || null,
            remedial_lesson_id: remedialLessonId,
            status: 'pending',
            total_questions: 10
        })
        .select()
        .single()

    if (setError || !homeworkSet) {
        console.error('Error creating homework set:', setError)
        return { status: 'ERROR', message: 'Failed to create homework set' }
    }

    // STEP 6: Insert all questions
    const allQuestions = [
        ...currentQuestions.map((q, i) => ({ ...q, order: i + 1, bucket: 'current', lessonId })),
        ...reviewQuestions.map((q, i) => ({ ...q, order: 7 + i, bucket: 'review', lessonId: reviewLesson?.lesson_id || lessonId })),
        ...remedialQuestions.map((q, i) => ({ ...q, order: 10, bucket: 'remedial', lessonId: remedialLessonId || lessonId }))
    ]

    const questionsToInsert = allQuestions.map(q => ({
        homework_set_id: homeworkSet.id,
        question_order: q.order,
        content: q.content,
        options: q.options,
        correct_answer: q.correct_answer,
        explanation: q.explanation,
        difficulty: q.bucket === 'current' ? getDifficultyValue(currentDifficulty) : q.bucket === 'review' ? 0.5 : 0.3,
        lesson_id: q.lessonId,
        bucket_type: q.bucket
    }))

    const { error: questionsError } = await supabase
        .from('homework_questions')
        .insert(questionsToInsert)

    if (questionsError) {
        console.error('Error inserting questions:', questionsError)
        // Clean up the set
        await supabase.from('homework_sets').delete().eq('id', homeworkSet.id)
        return { status: 'ERROR', message: 'Failed to create questions' }
    }

    revalidatePath('/dashboard/assignments')

    return {
        status: 'OK',
        homeworkId: homeworkSet.id,
        breakdown: {
            current: { count: currentQuestions.length, topic: lesson.name, difficulty: currentDifficulty },
            review: { count: reviewQuestions.length, topic: reviewLesson ? reviewLesson.lessons?.name ?? lesson.name : lesson.name },
            remedial: { count: remedialQuestions.length, topic: remedialLesson?.name || lesson.name }
        }
    }
}

/**
 * Helper: Generate questions for a lesson using AI
 */
async function generateQuestionsForLesson(
    lesson: any,
    difficulty: 'easy' | 'medium' | 'hard',
    count: number
): Promise<GeneratedQuestion[]> {
    const questions: GeneratedQuestion[] = []

    const difficultyDescriptions = {
        easy: 'Simple recall questions. Use clear language. Focus on basic definitions and facts.',
        medium: 'Application questions. Connect concepts to examples. Moderate complexity.',
        hard: 'Analytical questions. Require critical thinking. Multi-step reasoning.'
    }

    for (let i = 0; i < count; i++) {
        const uniqueSeed = `${Date.now()}-${Math.random().toString(36).substring(7)}`
        const correctOptionIndex = Math.floor(Math.random() * 4)
        const optionLabels = ['A', 'B', 'C', 'D']

        const prompt = `
            Role: Expert Maharashtra State Board Teacher.
            Task: Create a unique MCQ question.
            
            Context:
            - Topic: ${lesson.name}
            - Subject: ${lesson.subjects?.name ?? 'General'}
            - Standard: ${lesson.subjects?.standards?.name ?? 'Standard'}
            - Difficulty: ${difficulty.toUpperCase()}
            - Unique Seed: ${uniqueSeed}
            
            ${difficultyDescriptions[difficulty]}
            
            REQUIREMENTS:
            1. Correct answer MUST be Option ${optionLabels[correctOptionIndex]}.
            2. All 4 options must be plausible.
            3. Output ONLY valid JSON:
            
            {
                "content": "Question text...",
                "options": ["Option A", "Option B", "Option C", "Option D"],
                "correct_answer": "Exact text of correct option",
                "explanation": "Brief explanation"
            }
        `

        try {
            const completion = await groq.chat.completions.create({
                messages: [{ role: "user", content: prompt }],
                model: "llama-3.3-70b-versatile",
                temperature: 0.8,
                response_format: { type: "json_object" }
            })

            const content = completion.choices[0]?.message?.content
            if (content) {
                questions.push(JSON.parse(content))
            }
        } catch (e) {
            console.error('Question generation error:', e)
        }
    }

    return questions
}

function getDifficultyValue(difficulty: 'easy' | 'medium' | 'hard'): number {
    return difficulty === 'easy' ? 0.3 : difficulty === 'medium' ? 0.5 : 0.8
}

/**
 * Get all homework sets for a student
 */
export async function getStudentHomework(studentId: string) {
    const supabase = await createClient()

    const { data } = await supabase
        .from('homework_sets')
        .select(`
            id, title, status, total_questions, answered_count, correct_count,
            xp_earned, created_at, completed_at, due_date,
            topic_lesson:lessons!homework_sets_topic_lesson_id_fkey(name),
            review_lesson:lessons!homework_sets_review_lesson_id_fkey(name),
            remedial_lesson:lessons!homework_sets_remedial_lesson_id_fkey(name)
        `)
        .eq('student_id', studentId)
        .order('created_at', { ascending: false })

    return data || []
}

/**
 * Get homework details with all questions
 */
export async function getHomeworkDetails(homeworkId: string) {
    const supabase = await createClient()

    const { data: homework } = await supabase
        .from('homework_sets')
        .select(`
            *,
            topic_lesson:lessons!homework_sets_topic_lesson_id_fkey(name),
            review_lesson:lessons!homework_sets_review_lesson_id_fkey(name),
            remedial_lesson:lessons!homework_sets_remedial_lesson_id_fkey(name)
        `)
        .eq('id', homeworkId)
        .single()

    if (!homework) return null

    const { data: questions } = await supabase
        .from('homework_questions')
        .select('*')
        .eq('homework_set_id', homeworkId)
        .order('question_order', { ascending: true })

    return { ...homework, questions: questions || [] }
}

/**
 * Submit answer for a homework question
 */
export async function submitHomeworkAnswer(
    questionId: string,
    answer: string,
    timeTaken: number
) {
    const supabase = await createClient()

    // Get the question to check answer
    const { data: question } = await supabase
        .from('homework_questions')
        .select('*, homework_sets(id, student_id, answered_count, correct_count)')
        .eq('id', questionId)
        .single()

    if (!question) return { status: 'ERROR', message: 'Question not found' }

    const isCorrect = answer === question.correct_answer

    // Update the question
    await supabase
        .from('homework_questions')
        .update({
            student_answer: answer,
            is_correct: isCorrect,
            answered_at: new Date().toISOString(),
            time_taken_seconds: timeTaken
        })
        .eq('id', questionId)

    // Update homework set progress
    const homeworkSet = question.homework_sets
    if (!homeworkSet || typeof homeworkSet !== 'object') {
        return { status: 'ERROR', message: 'Invalid homework set data' }
    }

    const newAnsweredCount = (homeworkSet.answered_count || 0) + 1
    const newCorrectCount = (homeworkSet.correct_count || 0) + (isCorrect ? 1 : 0)

    const updateData: Record<string, any> = {
        answered_count: newAnsweredCount,
        correct_count: newCorrectCount
    }

    // Mark as in_progress if first answer
    if (homeworkSet.answered_count === 0) {
        updateData.started_at = new Date().toISOString()
        updateData.status = 'in_progress'
    }

    // Mark as completed if all answered
    if (newAnsweredCount >= 10) {
        updateData.status = 'completed'
        updateData.completed_at = new Date().toISOString()
        // Calculate XP: 10 base + 5 per correct + 20 bonus for 80%+
        const baseXP = 10
        const correctXP = newCorrectCount * 5
        const bonusXP = (newCorrectCount / 10) >= 0.8 ? 20 : 0
        updateData.xp_earned = baseXP + correctXP + bonusXP
    }

    await supabase
        .from('homework_sets')
        .update(updateData)
        .eq('id', homeworkSet.id)

    // Update streak if completed
    if (newAnsweredCount >= 10) {
        await updateStudentStreak(homeworkSet.student_id, updateData.xp_earned || 0)
    }

    revalidatePath('/dashboard/assignments')

    return {
        status: 'OK',
        isCorrect,
        explanation: question.explanation,
        progress: {
            answered: newAnsweredCount,
            correct: newCorrectCount,
            isComplete: newAnsweredCount >= 10
        }
    }
}

/**
 * Update student streak
 */
async function updateStudentStreak(studentId: string, xpEarned: number) {
    const supabase = await createClient()
    const today = new Date().toISOString().split('T')[0]

    const { data: streak } = await supabase
        .from('student_streaks')
        .select('*')
        .eq('student_id', studentId)
        .single()

    if (streak) {
        const lastDate = streak.last_activity_date
        const isConsecutive = lastDate &&
            (new Date(today).getTime() - new Date(lastDate).getTime()) <= 86400000 * 2 // Within 2 days

        const newStreak = lastDate === today ? streak.current_streak :
            isConsecutive ? streak.current_streak + 1 : 1

        await supabase
            .from('student_streaks')
            .update({
                current_streak: newStreak,
                longest_streak: Math.max(newStreak, streak.longest_streak),
                last_activity_date: today,
                total_xp: streak.total_xp + xpEarned
            })
            .eq('id', streak.id)
    } else {
        await supabase
            .from('student_streaks')
            .insert({
                student_id: studentId,
                current_streak: 1,
                longest_streak: 1,
                last_activity_date: today,
                total_xp: xpEarned
            })
    }
}

/**
 * Get available topics for homework
 */
export async function getAvailableTopics(studentId: string) {
    const supabase = await createClient()

    // Get student's class
    const { data: membership } = await supabase
        .from('class_members')
        .select('class_id, classes(standard, medium)')
        .eq('user_id', studentId)
        .eq('role', 'student')
        .limit(1)
        .single()

    if (!membership) return []

    const classInfo = membership.classes
    if (!classInfo || typeof classInfo !== 'object') return []

    // Get subjects and lessons for this standard
    const { data: subjects } = await supabase
        .from('subjects')
        .select(`
            id, name,
            lessons(id, name)
        `)
        .eq('standard_id', (await supabase
            .from('standards')
            .select('id')
            .eq('name', classInfo.standard)
            .single()
        ).data?.id)

    return subjects || []
}

/**
 * Get student streak info
 */
export async function getStudentStreak(studentId: string) {
    const supabase = await createClient()

    const { data } = await supabase
        .from('student_streaks')
        .select('*')
        .eq('student_id', studentId)
        .single()

    return data || { current_streak: 0, longest_streak: 0, total_xp: 0 }
}
