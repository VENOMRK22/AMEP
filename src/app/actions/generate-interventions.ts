'use server'

import { createClient } from '@/lib/supabase/server'

interface Intervention {
    student_id: string
    intervention_type: string
    description: string
    reason: string
    priority: string
    recommended_lessons?: number[]
}

/**
 * Generates intervention suggestions based on a student's risk profile.
 * Should be called periodically or when risk score updates.
 */
export async function generateInterventions(studentId: string, classId?: string) {
    const supabase = await createClient()

    // 1. Get Risk Data
    // We query the risk table we just created
    const { data: riskData } = await supabase
        .from('student_risk_scores')
        .select('*')
        .eq('student_id', studentId)
        .maybeSingle() // Use maybeSingle to avoid error if not yet calculated

    if (!riskData || riskData.composite_risk_score < 30) {
        return { status: 'OK', message: 'Student low risk, no interventions needed' }
    }

    const interventions: Intervention[] = []

    // 2. Analyze Factors & Generate Suggestions

    // A. High Confusion -> Remedial Practice
    if (riskData.confusion_score > 50) {
        // Find specific weak topics
        const { data: weakTopics } = await supabase
            .from('student_mastery')
            .select('lesson_id, lessons(name)')
            .eq('student_id', studentId)
            .lt('current_mastery_score', 60)
            .order('current_mastery_score', { ascending: true })
            .limit(3)

        if (weakTopics && weakTopics.length > 0) {
            interventions.push({
                student_id: studentId,
                intervention_type: 'REMEDIAL_PRACTICE',
                description: `Assign remedial practice for: ${weakTopics.map((t: any) => t.lessons?.name).join(', ')}`,
                reason: `High confusion score (${Math.round(riskData.confusion_score)}%) detected`,
                priority: 'HIGH',
                recommended_lessons: weakTopics.map((t: any) => t.lesson_id)
            })
        } else {
            interventions.push({
                student_id: studentId,
                intervention_type: 'TEACHER_CONFERENCE',
                description: "Schedule a 1-on-1 to identify confusion sources",
                reason: "High confusion score but no specific weak topics found (likely general conceptual gap)",
                priority: 'MEDIUM'
            })
        }
    }

    // B. Low Engagement -> Peer Tutoring / Gamification
    if (riskData.engagement_score < 30) {
        interventions.push({
            student_id: studentId,
            intervention_type: 'PEER_TUTORING',
            description: "Pair with an active peer buddy for next group project",
            reason: "Very low engagement detected recently",
            priority: 'MEDIUM'
        })
    }

    // C. Homework Issues -> Study Group
    if (riskData.homework_completion_rate < 50) {
        interventions.push({
            student_id: studentId,
            intervention_type: 'STUDY_GROUP',
            description: "Add to 'Homework Club' or after-school study group",
            reason: "Homework completion rate is critical (<50%)",
            priority: 'HIGH'
        })
    }

    // 3. Save Suggestions (deduplicating would be good, but simple insert for now)
    // We'll check if a similar suggestion exists in 'SUGGESTED' status

    let createdCount = 0
    for (const intervention of interventions) {
        // Check for existing similar active suggestion
        const { data: existing } = await supabase
            .from('intervention_suggestions')
            .select('id')
            .eq('student_id', studentId)
            .eq('intervention_type', intervention.intervention_type)
            .eq('status', 'SUGGESTED')
            .limit(1)

        if (!existing || existing.length === 0) {
            await supabase.from('intervention_suggestions').insert(intervention)
            createdCount++
        }
    }

    return { status: 'OK', interventionsCreated: createdCount }
}
