"use server"

import { createClient } from "@/lib/supabase/server"
import { Groq } from "groq-sdk"
import { revalidatePath } from "next/cache"

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })

/**
 * Metadata for Question Generation
 */
interface QuestionContext {
    standard: string
    subject: string
    topic: string
    difficulty: number
    bloom: string
}

/**
 * 1. GetNextQuestion (PURE AI MODE - No DB Fetch)
 * Every time, generate a fresh question via AI.
 */
export async function getNextQuestion(studentId: string, lessonId: number) {
    const supabase = await createClient()

    // Rule A: Get Mastery Score (Still needed for difficulty adjustment)
    const { data: masteryRecord } = await supabase
        .from('student_mastery')
        .select('current_mastery_score')
        .eq('student_id', studentId)
        .eq('lesson_id', lessonId)
        .single()

    const currentScore = masteryRecord?.current_mastery_score || 0

    // Rule B: Adjust Difficulty based on mastery
    let targetMin = 0.1, targetMax = 0.3, targetBloom = "Recall"

    if (currentScore < 30) {
        targetMin = 0.1; targetMax = 0.3; targetBloom = "Recall"
    } else if (currentScore <= 70) {
        targetMin = 0.4; targetMax = 0.7; targetBloom = "Apply"
    } else {
        targetMin = 0.8; targetMax = 1.0; targetBloom = "Analyze"
    }

    const targetDifficulty = (targetMin + targetMax) / 2

    // Fetch Lesson Context for AI Prompt
    const { data: lesson } = await supabase
        .from('lessons')
        .select('name, subjects(name, standards(name))')
        .eq('id', lessonId)
        .single()

    if (!lesson) return { status: 'ERROR', message: 'Lesson not found' }

    const context: QuestionContext = {
        topic: lesson.name,
        subject: (lesson.subjects as any)?.name,
        standard: (lesson.subjects as any)?.standards?.name,
        difficulty: targetDifficulty,
        bloom: targetBloom
    }

    // ALWAYS GENERATE NEW QUESTION VIA AI (No DB check)
    console.log(`[Engine] Generating FRESH question via AI for Lesson ${lessonId}...`)

    const generatedQuestion = await generateAIQuestion(context)

    if (generatedQuestion) {
        // Return directly without saving to DB (Pure Generative Mode)
        // We create a temporary ID for the client to use
        const tempQuestion = {
            id: `ai-${Date.now()}`, // Temporary ID
            content: generatedQuestion.content,
            options: generatedQuestion.options,
            correct_answer: generatedQuestion.correct_answer,
            explanation: generatedQuestion.explanation,
            difficulty_level: targetDifficulty,
            lesson_id: lessonId
        }

        return { status: 'OK', question: tempQuestion, masteryScore: currentScore }
    }

    return { status: 'ERROR', message: 'Failed to generate question' }
}

async function generateAIQuestion(ctx: QuestionContext) {
    // Add timestamp and random seed to ensure uniqueness
    const uniqueSeed = `${Date.now()}-${Math.random().toString(36).substring(7)}`

    // Randomize which option should be correct (A, B, C, or D)
    const correctOptionIndex = Math.floor(Math.random() * 4)
    const optionLabels = ['A', 'B', 'C', 'D']

    // Randomize question type
    const questionTypes = [
        "definition-based question",
        "application-based problem",
        "fill-in-the-blank",
        "calculation problem",
        "concept comparison question",
        "cause-and-effect question",
        "example identification question",
        "diagram interpretation question",
        "real-world scenario question"
    ]
    const randomType = questionTypes[Math.floor(Math.random() * questionTypes.length)]

    const prompt = `
        Role: Expert Maharashtra State Board Teacher.
        Task: Create a UNIQUE ${randomType} for the given topic.
        
        Context:
        - Standard: ${ctx.standard}
        - Subject: ${ctx.subject}
        - Topic: ${ctx.topic}
        - Difficulty: ${ctx.difficulty} (Scale 0.1-1.0)
        - Bloom's Level: ${ctx.bloom}
        - Question Type: ${randomType}
        - Unique Seed: ${uniqueSeed}

        CRITICAL REQUIREMENTS:
        1. The correct answer MUST be Option ${optionLabels[correctOptionIndex]} (the ${correctOptionIndex + 1}th option).
        2. All 4 options must be plausible and DIFFERENT from each other.
        3. DO NOT ask generic questions like "Which force..." - be CREATIVE and SPECIFIC!
        4. Cover DIFFERENT aspects, formulas, laws, or applications of the topic.
        5. Vary sentence structure and question phrasing.
        6. Include numerical problems, comparisons, or real-world examples when appropriate.
        7. Output ONLY valid JSON in this exact format:
        
        {
            "content": "Your unique question text here...",
            "options": ["Option A text", "Option B text", "Option C text", "Option D text"],
            "correct_answer": "The exact text of the correct option (must match Option ${optionLabels[correctOptionIndex]})",
            "explanation": "Brief explanation of why this is correct..."
        }
    `

    try {
        const completion = await groq.chat.completions.create({
            messages: [{ role: "user", content: prompt }],
            model: "llama-3.3-70b-versatile",
            temperature: 1.0, // Maximum creativity
            response_format: { type: "json_object" }
        })

        const content = completion.choices[0]?.message?.content
        if (content) return JSON.parse(content)
    } catch (e) {
        console.error("AI Generation Error:", e)
        return null
    }
}

/**
 * 2. Submit Answer (The Tracker)
 * Still tracks mastery score but doesn't block question generation.
 */
export async function submitAnswer(studentId: string, questionId: string, selectedAnswer: string, correctAnswer: string, lessonId: number, difficulty: number) {
    console.log(`[Action] Submitting answer for Student: ${studentId}`)
    const supabase = await createClient()

    const isCorrect = correctAnswer === selectedAnswer

    // Update Mastery Score
    const { data: mastery } = await supabase
        .from('student_mastery')
        .select('*')
        .eq('student_id', studentId)
        .eq('lesson_id', lessonId)
        .single()

    let newScore = mastery?.current_mastery_score || 0
    let newStreak = mastery?.streak_count || 0

    if (isCorrect) {
        const difficultyMultiplier = difficulty || 0.5
        newScore = Math.min(newScore + (10 * difficultyMultiplier), 100)
        newStreak += 1
    } else {
        newScore = Math.max(newScore - 5, 0)
        newStreak = 0
    }

    // Upsert Mastery
    const { error: masteryError } = await supabase
        .from('student_mastery')
        .upsert({
            student_id: studentId,
            lesson_id: lessonId,
            current_mastery_score: newScore,
            streak_count: newStreak,
            last_practiced_at: new Date().toISOString()
        }, { onConflict: 'student_id, lesson_id' })

    if (masteryError) console.error("Mastery Update Error:", masteryError)

    // Clear Cache
    revalidatePath('/dashboard/adaptive-learning/practice')

    console.log(`[Action] Mastery updated. New score: ${newScore}`)
    return { status: 'OK', isCorrect, newScore }
}
