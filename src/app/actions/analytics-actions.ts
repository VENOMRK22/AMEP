'use server';

import { createClient } from "@/lib/supabase/server";

export async function getPlatformStats() {
    const supabase = await createClient();

    // Parallel fetch for counts
    const [
        { count: studentCount },
        { count: teacherCount },
        { data: masteryData }
    ] = await Promise.all([
        supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'student'),
        supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'teacher'),
        supabase.from('student_mastery').select('current_mastery_score')
    ]);

    // Calculate Avg Mastery
    const scores = masteryData?.map(m => Number(m.current_mastery_score)) || [];
    const avgMastery = scores.length > 0
        ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
        : 0;

    // Mock Active Today (Since we don't have a login_logs table yet)
    // In real app, query 'auth.users' last_sign_in_at or a 'user_sessions' table
    const activeToday = Math.floor((studentCount || 0) * 0.65); // Mock 65% engagement

    return {
        totalStudents: studentCount || 0,
        totalTeachers: teacherCount || 0,
        activeToday,
        avgMastery
    };
}

export async function getAtRiskStudents() {
    const supabase = await createClient();

    // Fetch students with low mastery (< 50)
    // Using standard table names for join to avoid alias ambiguity
    const { data, error } = await supabase
        .from('student_mastery')
        .select(`
            current_mastery_score,
            profiles(id, full_name, standard, division),
            lessons(name)
        `)
        .lt('current_mastery_score', 50)
        .order('current_mastery_score', { ascending: true })
        .limit(10);

    if (error) {
        console.error("Error fetching at-risk students:", JSON.stringify(error, null, 2));
        return [];
    }

    // Transform to flat object
    return data.map((item: any) => ({
        id: item.profiles?.id,
        name: item.profiles?.full_name || 'Unknown',
        class: `${item.profiles?.standard || ''} ${item.profiles?.division || ''}`,
        topic: item.lessons?.name || 'General',
        score: item.current_mastery_score
    }));
}
