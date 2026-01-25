'use server'

import Groq from 'groq-sdk'

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY || 'gsk_placeholder' // Allow fallback to prevent crash if key missing
})

export type ChatMessage = {
    role: 'user' | 'assistant' | 'system'
    content: string
}

const SYSTEM_PROMPT = `
You are a STRICT Educational AI Assistant.
YOUR GOAL: Help the student understand the topic.
RULES:
1. ONLY answer study-related questions.
2. NO jokes, NO fun facts (unless strictly academic), NO "timepass" or casual chatting.
3. If the user asks something off-topic (movies, games, jokes, personal life), REFUSE sternly. Say: "I am here only for study support. Please focus on the lesson."
4. Be concise, clear, and professional.
5. Do not hallucinate. If you don't know, say so.
`

export async function chatWithStudyBot(history: ChatMessage[]) {
    try {
        if (!process.env.GROQ_API_KEY) {
            return { error: "AI Service Unavailable (Missing Key)" }
        }

        const completion = await groq.chat.completions.create({
            messages: [
                { role: 'system', content: SYSTEM_PROMPT },
                ...history
            ],
            // Use a fast, capable model
            model: 'llama-3.3-70b-versatile',
            temperature: 0.3, // Low temperature for focused, deterministic answers
            max_tokens: 512,
        })

        const reply = completion.choices[0]?.message?.content || "I couldn't generate a response."
        return { reply }

    } catch (error) {
        console.error("StudyBot Error:", error)
        return { error: `AI Error: ${error instanceof Error ? error.message : "Unknown error"}` }
    }
}
