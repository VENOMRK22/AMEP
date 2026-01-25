"use server"

import { createClient } from "@/lib/supabase/server"
import { Groq } from "groq-sdk"
import { revalidatePath } from "next/cache"
import type { LessonWithSubject } from "@/types/database"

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
 * @param previousQuestions - Array of previously asked question texts to avoid repetition
 */
export async function getNextQuestion(studentId: string, lessonId: number, previousQuestions: string[] = []) {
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
        subject: lesson.subjects?.name ?? 'General',
        standard: lesson.subjects?.standards?.name ?? 'Standard',
        difficulty: targetDifficulty,
        bloom: targetBloom
    }

    // ALWAYS GENERATE NEW QUESTION VIA AI (No DB check)
    // Pass last 5 questions to avoid (limit to prevent prompt getting too long)
    const recentQuestions = previousQuestions.slice(-5)
    console.log(`[Engine] Generating FRESH question via AI for Lesson ${lessonId}...`, { avoidCount: recentQuestions.length })

    const generatedQuestion = await generateAIQuestion(context, recentQuestions)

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

async function generateAIQuestion(ctx: QuestionContext, previousQuestions: string[] = []) {
    // Add timestamp and random seed to ensure uniqueness
    const uniqueSeed = `${Date.now()}-${Math.random().toString(36).substring(7)}-${Math.random().toString(36).substring(7)}`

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

    // RANDOMIZATION ENHANCEMENT: Focus areas to explore different aspects
    const focusAreas = [
        "definition and meaning",
        "key characteristics",
        "examples and instances",
        "differences and comparisons",
        "causes and effects",
        "applications in daily life",
        "related concepts",
        "historical background",
        "important facts",
        "common misconceptions",
        "step-by-step process",
        "advantages and disadvantages",
        "scientific principles",
        "famous examples or experiments"
    ]
    const randomFocus = focusAreas[Math.floor(Math.random() * focusAreas.length)]

    // RANDOMIZATION: Question starters for variety
    const questionStarters = [
        "What", "Which", "How", "Why", "When", "Where",
        "Define", "Explain", "Identify", "State", "Name",
        "Give an example of", "What is the meaning of",
        "What happens when", "What is the purpose of"
    ]
    const randomStarter = questionStarters[Math.floor(Math.random() * questionStarters.length)]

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

    // Build avoid list from previous questions
    const avoidSection = previousQuestions.length > 0
        ? `\n        AVOID THESE PREVIOUSLY ASKED QUESTIONS (DO NOT REPEAT OR REPHRASE THESE):\n        ${previousQuestions.map((q, i) => `${i + 1}. "${q}"`).join('\n        ')}\n`
        : ''

    const prompt = `
        Role: Expert Maharashtra State Board Teacher.
        Task: Create a COMPLETELY UNIQUE and FRESH ${randomType} for the given topic.
        
        Context:
        - Standard: ${ctx.standard}
        - Subject: ${ctx.subject}
        - Topic: ${ctx.topic}
        - Bloom's Level: ${ctx.bloom}
        - Question Type: ${randomType}
        - Unique Seed: ${uniqueSeed}

        MANDATORY FOCUS FOR THIS QUESTION: Focus on "${randomFocus}" aspect of the topic.
        SUGGESTED QUESTION STARTER: Try starting with "${randomStarter}..." 

        DIFFICULTY LEVEL: ${difficultyDescription}
        ${avoidSection}
        CRITICAL REQUIREMENTS:
        1. The correct answer MUST be Option ${optionLabels[correctOptionIndex]} (the ${correctOptionIndex + 1}th option).
        2. All 4 options must be plausible and DIFFERENT from each other.
        3. STRICTLY follow the difficulty level instructions above!
        4. This question MUST be COMPLETELY DIFFERENT from any previously asked questions.
        5. Focus on the specific aspect mentioned above: "${randomFocus}".
        6. DO NOT repeat patterns, phrasings, or structures from previous questions.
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
            temperature: 0.9, // Higher for more variety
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

    // Fetch recent activity history for weighted average calculation
    const { data: recentAttempts } = await supabase
        .from('activity_logs')
        .select('is_correct, difficulty_level, attempted_at')
        .eq('student_id', studentId)
        .eq('lesson_id', lessonId)
        .order('attempted_at', { ascending: false })
        .limit(20)

    // Import mastery calculation functions
    const { calculateWeightedMastery, calculateDecay, getGhostHunterStatus } = await import('@/lib/mastery-formula')

    // Calculate new mastery score using weighted average
    const newScore = calculateWeightedMastery(
        recentAttempts || [],
        { isCorrect, difficulty: difficulty || 0.5 }
    )

    // Get current mastery record for decay calculation
    const { data: mastery } = await supabase
        .from('student_mastery')
        .select('*')
        .eq('student_id', studentId)
        .eq('lesson_id', lessonId)
        .single()

    // Calculate days since last practice for decay
    const daysSinceLastPractice = mastery?.last_practiced_at
        ? Math.floor((Date.now() - new Date(mastery.last_practiced_at).getTime()) / (1000 * 60 * 60 * 24))
        : 0

    // Apply exponential decay if topic hasn't been practiced recently
    const decayFactor = calculateDecay(daysSinceLastPractice)
    const finalScore = Math.max(Math.min(newScore * decayFactor, 100), 0)

    // Get Ghost Hunter status
    const ghostStatus = getGhostHunterStatus(decayFactor)
    const isGhostHunterActive = ghostStatus.level !== 'NONE'

    // Update streak count
    let newStreak = mastery?.streak_count || 0
    if (isCorrect) {
        newStreak += 1
    } else {
        newStreak = 0
    }

    // Upsert Mastery with new formula
    const { error: masteryError } = await supabase
        .from('student_mastery')
        .upsert({
            student_id: studentId,
            lesson_id: lessonId,
            current_mastery_score: finalScore,
            decay_factor: decayFactor,
            days_since_practice: daysSinceLastPractice,
            ghost_hunter_active: isGhostHunterActive,
            streak_count: newStreak,
            total_attempts: (mastery?.total_attempts || 0) + 1,
            last_practiced_at: new Date().toISOString()
        }, { onConflict: 'student_id, lesson_id' })

    if (masteryError) console.error("Mastery Update Error:", masteryError)

    // Log the attempt with difficulty level
    const { error: logError } = await supabase
        .from('activity_logs')
        .insert({
            student_id: studentId,
            question_id: questionId,
            lesson_id: lessonId,
            is_correct: isCorrect,
            selected_answer: selectedAnswer,
            difficulty_level: difficulty,
            attempted_at: new Date().toISOString()
        })

    if (logError) console.error("Activity Log Error:", logError)

    // Clear Cache
    revalidatePath('/dashboard/adaptive-learning/practice')

    console.log(`[Action] Mastery updated. New score: ${finalScore}, Decay: ${decayFactor}, Ghost Hunter: ${isGhostHunterActive}`)

    return {
        status: 'OK',
        isCorrect,
        newScore: finalScore,
        decayFactor,
        ghostHunterStatus: ghostStatus,
        streakCount: newStreak
    }
}

