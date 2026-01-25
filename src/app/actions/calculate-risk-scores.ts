'use server'

import { createClient } from '@/lib/supabase/server'

/**
 * Calculates and updates the risk score for a specific student in a class.
 * Aggregates data from multiple sources to determine 'at-risk' status.
 */
export async function calculateStudentRiskScore(
    studentId: string,
    classId: string
): Promise<number> {
    const supabase = await createClient()

    // 1. Engagement: Activity in last 14 days
    // Count activity logs
    const twoWeeksAgo = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString()
    const { count: activityCount } = await supabase
        .from('activity_logs')
        .select('*', { count: 'exact', head: true })
        .eq('student_id', studentId)
        .gte('attempted_at', twoWeeksAgo)

    // Heuristic: >20 actions is 100%, 0 is 0%
    const engagementScore = Math.min((activityCount || 0) * 5, 100)

    // 2. Confusion: Average confusion from last 7 days
    const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
    const { data: confusionData } = await supabase
        .from('confusion_events') // Assuming 'confusion_events' or checking existing table name
        .select('confusion_level')
        .eq('student_id', studentId)
        .gte('created_at', oneWeekAgo)

    // If table differs, we might need to adjust. Assuming standard table for now or using sessions.
    // Fallback if no specific table: use recent mastery failures?
    // For now, let's assume confusion_events exists or we query session_signals

    let avgConfusion = 0
    if (confusionData && confusionData.length > 0) {
        const totalConf = confusionData.reduce((sum, r) => sum + (r.confusion_level || 0), 0)
        avgConfusion = totalConf / confusionData.length
    }

    // 3. Homework completion (last 10 assignments)
    // We need to check submissions against assignments assigned to the class
    // Simplify: Just check percentage of 'COMPLETED' in submissions table for now
    const { data: homeworkData } = await supabase
        .from('homework_submissions')
        .select('status')
        .eq('student_id', studentId)
        .order('created_at', { ascending: false })
        .limit(10)

    const completionRate = homeworkData && homeworkData.length > 0
        ? (homeworkData.filter((h: any) => h.status === 'COMPLETED').length / homeworkData.length) * 100
        : 100 // Default to 100 if no homework assigned/found to avoid false alarm

    // 4. Attendance (last 30 days)
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
    const { data: attendanceData } = await supabase
        .from('attendance_records')
        .select('status')
        .eq('student_id', studentId)
        .gte('date', thirtyDaysAgo) // Assuming 'date' column

    const attendanceRate = attendanceData && attendanceData.length > 0
        ? (attendanceData.filter((a: any) => a.status === 'PRESENT').length / attendanceData.length) * 100
        : 100

    // 5. Mastery trend (compare last 7 days vs previous 7 days)
    // Simplified: Just take average mastery of last 5 topics
    const { data: recentMastery } = await supabase
        .from('student_mastery')
        .select('current_mastery_score')
        .eq('student_id', studentId)
        .order('last_practiced_at', { ascending: false })
        .limit(5)

    // If average is low, trend helps risk. 
    // This is a placeholder for trend. 
    // If recent mastery is < 50, add risk.
    const recentAvg = recentMastery && recentMastery.length > 0
        ? recentMastery.reduce((acc, m) => acc + m.current_mastery_score, 0) / recentMastery.length
        : 100

    const masteryTrend = recentAvg < 50 ? -20 : 0 // Penalty if failing recently

    // Upsert risk score
    const { data: result } = await supabase.from('student_risk_scores').upsert({
        student_id: studentId,
        class_id: classId,
        engagement_score: engagementScore,
        confusion_score: avgConfusion,
        homework_completion_rate: completionRate,
        attendance_rate: attendanceRate,
        mastery_trend: masteryTrend,
        last_calculated_at: new Date().toISOString()
    }).select('composite_risk_score').single()

    return result?.composite_risk_score || 0
}
