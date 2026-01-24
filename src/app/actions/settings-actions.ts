'use server';

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function getSystemSettings() {
    const supabase = await createClient();
    const { data, error } = await supabase
        .from('system_settings')
        .select('*')
        .order('key', { ascending: true });

    if (error) {
        console.error('Error fetching settings:', error);
        return [];
    }
    return data;
}

export async function updateSetting(key: string, value: string) {
    const supabase = await createClient();

    // Auth check should be handled by RLS, but double check here is good practice
    const { error } = await supabase
        .from('system_settings')
        .update({ value, updated_at: new Date().toISOString() })
        .eq('key', key);

    if (error) {
        return { error: error.message };
    }

    revalidatePath('/dashboard/admin/settings');
    return { success: true };
}
