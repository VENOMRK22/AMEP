'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

// Load all available keys
const API_KEYS = [
    process.env.GROQ_API_KEY,
    process.env.GROQ_API_KEY_1,
    process.env.GROQ_API_KEY_2
].filter(Boolean) as string[]

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions'

type AIProjectInput = {
    standard: string
    subject: string
    lesson: string
    topic: string
    duration: string
    customPrompt: string
    classId?: string
}

async function callGroqAPI(messages: any[], keyIndex: number = 0): Promise<any> {
    const loadedKeysCount = API_KEYS.length
    if (keyIndex >= loadedKeysCount) {
        throw new Error(`All ${loadedKeysCount} API keys exhausted or failed. Last error was key specific.`)
    }

    const apiKey = API_KEYS[keyIndex]

    try {
        console.log(`[Groq] Attempting with Key #${keyIndex + 1}/${loadedKeysCount}...`)
        console.log(`[Groq] API Key starts with: ${apiKey?.substring(0, 10)}...`)

        const response = await fetch(GROQ_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                messages: messages,
                model: 'llama-3.3-70b-versatile', // Updated to newer model (llama3-70b-8192 is deprecated)
                temperature: 0.7,
                response_format: { type: "json_object" } // Enforce JSON
            })
        })

        if (!response.ok) {
            const errorBody = await response.text()
            console.error(`[Groq] Key #${keyIndex + 1} failed: Status ${response.status} - ${errorBody}`)

            // If strictly rate limited (429), or ANY error really, we try the next key for resilience
            // But good to know WHY it failed.
            if (response.status === 429 || response.status === 401 || response.status >= 500) {
                console.warn(`[Groq] Key #${keyIndex + 1} unusable (${response.status}). Switching...`)
                return callGroqAPI(messages, keyIndex + 1)
            }
            throw new Error(`Groq API Error (${response.status}): ${errorBody}`)
        }

        return await response.json()
    } catch (error) {
        // If it's the recursive call error, propagate it
        if (error instanceof Error && error.message.includes('API keys exhausted')) {
            throw error
        }
        // For distinct network errors, also try next key just in case
        console.warn(`[Groq] Key #${keyIndex + 1} Network/Unknown failure: ${error}. Switching...`)
        return callGroqAPI(messages, keyIndex + 1)
    }
}

export async function generateProjectAI(input: AIProjectInput) {
    if (API_KEYS.length === 0) {
        return { success: false, error: 'Groq API Keys are missing in server environment.' }
    }

    const { standard, subject, lesson, topic, duration, customPrompt } = input

    const systemPrompt = `
        ### ROLE & IDENTITY
        You are an Expert Curriculum Designer for the Maharashtra State Board (SSC/HSC). 
        Your Goal: Create a rigorous, standard-aligned Project-Based Learning (PBL) module strictly based on the provided Input Data.

        ### STRICT GENERATION RULES (The "Deep Logic")

        1.  **Rule of "Universal Submission Format" (MANDATORY):**
            *   Every project MUST end with these instructions:
                *   *Format:* Single PDF File (Max 10MB).
                *   *Naming:* RollNo_Subject_ProjectTitle.pdf.
                *   *Structure:* 
                    1. Title Page (Name, School, Roll No, Subject)
                    2. Index & Acknowledgement
                    3. Introduction (The "Driving Question" & Aim)
                    4. Methodology (Photos, Surveys, Data)
                    5. Observations & Calculations (Tables/Graphs)
                    6. Conclusion (Answer to Driving Question)
                    7. Bibliography

        2.  **Rule of "Textbook Grounding & Local Context":**
            *   Map to at least 3 specific textbook concepts.
            *   Use Maharashtra-specific context (e.g., "MSEB Bill Buster", "Mumbai Humidity", "Sahyadri Forts").

        3.  **Rule of "The 4-Phase Structure" (Strictly follow this):**
            *   **Phase 1: Prep/Research:** (e.g., Collect bills, Make a clinometer, Select interview candidate).
            *   **Phase 2: Execution/Experiment:** (e.g., Log usage for 3 days, Coat nails, Measure height).
            *   **Phase 3: Observation/Analysis:** (e.g., Compare with MSEB bill, Graph growth rate).
            *   **Phase 4: Conclusion/Output:** (e.g., Propose saving plan, Create Travel Brochure, Write Character Sketch).

        4.  **Rule of "Deep Step-by-Step Instructions":**
            *   Provide numbered, actionable steps for each phase.
            *   *Example:* "Step 1: Plant two identical Moong seeds..." instead of "Plant seeds."

        ### OUTPUT FORMAT (Strict JSON)
        You must return valid JSON only. Do not write conversational text.
        
        {
          "project_title": "String (Catchy & Academic, e.g., 'The MSEB Bill Buster')",
          "driving_question": "String (Open-ended & Solvable)",
          "difficulty_level": "Easy | Medium | Hard",
          "learning_objectives": ["Concept A", "Concept B", "Skill C"],
          "materials_needed": ["Item 1", "Item 2"],
          "milestones": [
            {
              "phase_number": 1,
              "title": "Phase 1: [Name]",
              "description": "Step-by-step instructions:\n1. ...\n2. ...",
              "deliverable_type": "text | file | image",
              "estimated_time": "2 hours"
            },
            {
              "phase_number": 2,
              "title": "Phase 2: [Name]",
              "description": "Step-by-step instructions:\n1. ...\n2. ...",
              "deliverable_type": "file",
              "estimated_time": "4 hours"
            },
            {
              "phase_number": 3,
              "title": "Phase 3: [Name]",
              "description": "Step-by-step instructions:\n1. ...\n2. ...",
              "deliverable_type": "text",
              "estimated_time": "3 hours"
            },
            {
              "phase_number": 4,
              "title": "Phase 4: Conclusion & Submission",
              "description": "**Final Compilation Steps:**\n1. Compile your work into the Universal PDF Format.\n2. Ensure Title Page, Index, and Bibliography are included.\n3. Answer the Driving Question in the Conclusion.\n\n**Submission:** Upload RollNo_Subject_ProjectTitle.pdf",
              "deliverable_type": "file",
              "estimated_time": "2 hours"
            }
          ],
          "rubric_criteria": {
            "concept_accuracy": "How well they applied textbook definitions (0-5 marks)",
            "innovation": "Creativity in solution (0-5 marks)"
          }
        }
    `

    const userPrompt = `
        Create a PBL project for:
        Standard: ${standard}
        Subject: ${subject}
        Lesson/Context: ${lesson}
        Topic: ${topic}
        Duration: ${duration}
        Additional Constraints: ${customPrompt}
    `

    try {
        const completion = await callGroqAPI([
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt }
        ])

        const content = completion.choices[0]?.message?.content

        // Parse JSON
        let projectData
        try {
            const cleanContent = content.replace(/```json/g, '').replace(/```/g, '').trim()
            projectData = JSON.parse(cleanContent)
        } catch (e) {
            console.error('JSON Parse Error:', e)
            return { success: false, error: 'AI generated invalid data format.' }
        }

        // Save to Database
        const supabase = await createClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) return { success: false, error: 'Unauthorized' }

        // 1. Create Project
        const { data: project, error: projError } = await supabase
            .from('projects')
            .insert({
                title: projectData.project_title, // Map from new JSON key
                driving_question: projectData.driving_question,
                subject: subject,
                standard: standard,
                duration: duration,
                class_id: input.classId,
                created_by: user.id,
                status: 'draft',
                // Store extra metadata if your schema allows, or ignore
                // metadata: { 
                //    difficulty: projectData.difficulty_level,
                //    objectives: projectData.learning_objectives,
                //    materials: projectData.materials_needed,
                //    rubric: projectData.rubric_criteria
                // }
            })
            .select()
            .single()

        if (projError || !project) {
            return { success: false, error: projError?.message || 'DB Error' }
        }

        // 2. Create Milestones
        if (projectData.milestones && Array.isArray(projectData.milestones)) {
            const milestones = projectData.milestones.map((m: any, index: number) => ({
                project_id: project.id,
                week_number: m.phase_number || (index + 1),
                title: m.title,
                description: `${m.description}\n\nDeliverable: ${m.deliverable_type}\nEstimated Time: ${m.estimated_time}`, // Combine details into description
                type: m.phase_number === 1 ? 'research' :
                    m.phase_number === 2 ? 'execution' :
                        m.phase_number === 3 ? 'analysis' : 'submission'
            }))

            const { error: milestoneError } = await supabase.from('project_milestones').insert(milestones)
            if (milestoneError) {
                console.error('Error seeding milestones:', milestoneError)
                return { success: true, data: project, warning: `Project created, but milestones failed: ${milestoneError.message} (${milestoneError.code})` }
            }
        }

        return { success: true, data: { ...project, milestones: projectData.milestones } }

    } catch (error: any) {
        console.error('Action Error:', error)
        return { success: false, error: error.message || 'Internal Server Error' }
    }
}
