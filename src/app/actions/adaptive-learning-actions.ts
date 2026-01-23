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

    // Subject-specific question types
    const subjectLower = ctx.subject?.toLowerCase() || ''

    const mathScienceTypes = [
        "definition-based question",
        "concept explanation question",
        "formula identification question",
        "simple calculation problem",
        "comparison question",
        "real-world application question"
    ]

    const languageTypes = [
        "comprehension question",
        "vocabulary meaning question",
        "grammar identification question",
        "fill-in-the-blank",
        "sentence correction question",
        "passage analysis question"
    ]

    const socialScienceTypes = [
        "definition-based question",
        "cause-and-effect question",
        "historical event question",
        "concept comparison question",
        "map or diagram question",
        "real-world application question"
    ]

    // Select question types based on subject
    let availableTypes: string[]
    if (subjectLower.includes('math') || subjectLower.includes('science') || subjectLower.includes('physics') || subjectLower.includes('chemistry') || subjectLower.includes('biology')) {
        availableTypes = mathScienceTypes
    } else if (subjectLower.includes('english') || subjectLower.includes('hindi') || subjectLower.includes('marathi') || subjectLower.includes('language')) {
        availableTypes = languageTypes
    } else if (subjectLower.includes('history') || subjectLower.includes('geography') || subjectLower.includes('civics') || subjectLower.includes('social')) {
        availableTypes = socialScienceTypes
    } else {
        // Default balanced types
        availableTypes = [
            "definition-based question",
            "concept explanation question",
            "fill-in-the-blank",
            "comparison question",
            "real-world application question"
        ]
    }

    // Filter by difficulty - avoid complex calculations for beginners
    if (ctx.difficulty < 0.4) {
        // Easy: Only simple recall types, NO calculations
        availableTypes = availableTypes.filter(t =>
            !t.includes('calculation') &&
            !t.includes('analysis') &&
            !t.includes('application')
        )
        // Ensure at least basic types remain
        if (availableTypes.length === 0) {
            availableTypes = ["definition-based question", "fill-in-the-blank"]
        }
    } else if (ctx.difficulty < 0.7) {
        // Medium: Allow applications but avoid complex calculations
        availableTypes = availableTypes.filter(t => !t.includes('complex'))
    }
    // High difficulty: all types allowed

    const randomType = availableTypes[Math.floor(Math.random() * availableTypes.length)]

    // Build difficulty description for clearer AI instructions
    let difficultyDescription: string
    if (ctx.difficulty < 0.4) {
        difficultyDescription = `EASY (${ctx.difficulty})
          → Use SIMPLE, clear language suitable for beginners
          → Ask DIRECT recall questions like "What is...", "Define...", "Name the..."
          → NO calculations or numerical problems
          → Focus on basic concepts and definitions
          → Keep the question SHORT and straightforward`
    } else if (ctx.difficulty < 0.7) {
        difficultyDescription = `MEDIUM (${ctx.difficulty})
          → Use moderate complexity language
          → Ask application questions like "Explain how...", "What happens when..."
          → Simple calculations are allowed (if math/science)
          → Connect concepts to real-world examples
          → Require understanding, not just memorization`
    } else {
        difficultyDescription = `HARD (${ctx.difficulty})
          → Use advanced language and terminology
          → Ask analytical questions like "Compare...", "Analyze...", "Why does..."
          → Complex multi-step problems are allowed
          → Require critical thinking and synthesis
          → Challenge the student's deep understanding`
    }

    const prompt = `
        Role: Expert Maharashtra State Board Teacher.
        Task: Create a UNIQUE ${randomType} for the given topic.
        
        Context:
        - Standard: ${ctx.standard}
        - Subject: ${ctx.subject}
        - Topic: ${ctx.topic}
        - Bloom's Level: ${ctx.bloom}
        - Question Type: ${randomType}
        - Unique Seed: ${uniqueSeed}

        DIFFICULTY LEVEL: ${difficultyDescription}

        CRITICAL REQUIREMENTS:
        1. The correct answer MUST be Option ${optionLabels[correctOptionIndex]} (the ${correctOptionIndex + 1}th option).
        2. All 4 options must be plausible and DIFFERENT from each other.
        3. STRICTLY follow the difficulty level instructions above!
        4. Match the question complexity to the student's current level.
        5. Vary sentence structure and question phrasing.
        6. Output ONLY valid JSON in this exact format:
        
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
            temperature: 0.7, // Reduced for more consistent output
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
