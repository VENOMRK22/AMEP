'use server';

import { createClient } from "@/lib/supabase/server";

export async function getStandards() {
    const supabase = await createClient();
    const { data, error } = await supabase
        .from('standards')
        .select('*')
        .order('name', { ascending: true }); // e.g. 10th, 9th

    if (error) {
        console.error('Error fetching standards:', error);
        return [];
    }
    return data;
}

export async function getSubjects(standardId: number, medium: string = 'english') {
    const supabase = await createClient();

    // Also count lessons for each subject
    const { data, error } = await supabase
        .from('subjects')
        .select(`
      *,
      lessons:lessons(count)
    `)
        .eq('standard_id', standardId)
        .eq('medium', medium)
        .order('sequence', { ascending: true });

    if (error) {
        console.error('Error fetching subjects:', error);
        return [];
    }

    // Flattens the count object
    return data.map((subject: any) => ({
        ...subject,
        lessonCount: subject.lessons[0]?.count || 0
    }));
}

export async function getLessons(subjectId: number) {
    const supabase = await createClient();
    const { data, error } = await supabase
        .from('lessons')
        .select('*')
        .eq('subject_id', subjectId)
        .order('sequence', { ascending: true });

    if (error) {
        console.error('Error fetching lessons:', error);
        return [];
    }
    return data;
}

export async function getSubjectDetails(subjectId: number) {
    const supabase = await createClient();
    const { data, error } = await supabase
        .from('subjects')
        .select('*, standard:standards(name)')
        .eq('id', subjectId)
        .single();

    if (error) {
        return null;
    }
    return data;
}
