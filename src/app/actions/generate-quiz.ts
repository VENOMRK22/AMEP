'use server'

import Groq from 'groq-sdk'

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
})

export type GeneratedQuestion = {
    id: number
    text: string
    options: string[]
    correct_index: number
}

export async function generateQuizFromText(text: string, numQuestions: number = 5): Promise<GeneratedQuestion[]> {
    try {
        const completion = await groq.chat.completions.create({
            messages: [
                {
                    role: 'system',
                    content: `You are a Real-Time Quiz Generator for a classroom.
Input: A paragraph of educational text.
Task: Generate ${numQuestions} multiple-choice questions (MCQs) strictly based on this text.

Constraints:
1. Difficulty: Moderate. Avoid trivial recall; focus on understanding the core meaning.
2. Unique Concepts: Each question must test a different concept or fact. Do not ask multiple questions about the same sentence or specific detail.
3. Strict Text Adherence: Do NOT use outside knowledge. If the text doesn't say it, don't ask it.
4. Brevity: Questions must be short (under 15 words) and direct.
5. No Logic Puzzles: Questions should be direct comprehension, not multi-step logical deductions.
6. Randomize the position of the correct answer.

Output Format (STRICT JSON ARRAY):
[
  {
    "id": 1,
    "text": "Question text here",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correct_index": 0 // 0-3 index
  }
]`
                },
                {
                    role: 'user',
                    content: `Text content to generate quiz from:\n\n${text}`
                }
            ],
            model: 'llama-3.3-70b-versatile',
            temperature: 0.5, // Slightly creative but focused
            response_format: { type: 'json_object' }
        })

        const content = completion.choices[0]?.message?.content
        if (!content) {
            throw new Error('No content received from AI')
        }

        // Parse the JSON response
        // Sometimes LLMs wrap the array in a key like "questions": [...] or just return the array
        let parsedData: any
        try {
            parsedData = JSON.parse(content)
        } catch (e) {
            console.error('Failed to parse AI response:', content)
            throw new Error('Invalid JSON format from AI')
        }

        let questions: GeneratedQuestion[] = []

        if (Array.isArray(parsedData)) {
            questions = parsedData
        } else if (parsedData.questions && Array.isArray(parsedData.questions)) {
            questions = parsedData.questions
        } else {
            // Fallback: try to find an array in values
            const possibleArray = Object.values(parsedData).find(val => Array.isArray(val))
            if (possibleArray) {
                questions = possibleArray as GeneratedQuestion[]
            } else {
                throw new Error('Could not extract questions array from response')
            }
        }

        // Ensure ids are present and unique
        return questions.map((q, idx) => ({
            ...q,
            id: idx + 1, // Force sequential IDs
            // Ensure options is always an array of strings
            options: Array.isArray(q.options) ? q.options.map(String) : []
        })).slice(0, numQuestions)

    } catch (error) {
        console.error('Error generating quiz:', error)
        return [] // Return empty array on failure to handle gracefully in UI
    }
}
