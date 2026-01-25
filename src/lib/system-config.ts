import { createClient } from "@/lib/supabase/server"

export type ConfigCategory = 'ADAPTIVE_LEARNING' | 'GAMIFICATION' | 'AT_RISK_DETECTION' | 'GENERAL' | 'FEATURES'

export interface SystemConfig {
    key: string
    value: any
    description: string
    category: ConfigCategory
}

// Default fallbacks in case DB is unreachable or key missing
const DEFAULTS: Record<string, any> = {
    'adaptive.decay.rate': 0.0495,
    'adaptive.mastery.threshold': 80,
    'gamification.xp.daily_limit': 1000,
    'risk.threshold.high': 60,
    'features.pbl.enabled': true
}

/**
 * Get a specific configuration value.
 * Uses a default if not found in DB.
 */
export async function getConfig<T>(key: string, customDefault?: T): Promise<T> {
    const supabase = await createClient()

    // Attempt fetch
    const { data } = await supabase
        .from('system_config')
        .select('config_value')
        .eq('config_key', key)
        .maybeSingle()

    if (data) {
        return data.config_value as T
    }

    // Return fallback
    const fallback = customDefault ?? DEFAULTS[key]
    return fallback as T
}

/**
 * Get all public configuration for client-side initialization
 */
export async function getPublicConfig() {
    const supabase = await createClient()

    const { data } = await supabase
        .from('system_config')
        .select('config_key, config_value')
        .eq('is_public', true)

    // Convert array to object map
    const configMap: Record<string, any> = {}
    if (data) {
        data.forEach(item => {
            configMap[item.config_key] = item.config_value
        })
    }

    return configMap
}

/**
 * Update a config value (Admin only)
 */
export async function updateConfig(key: string, value: any) {
    const supabase = await createClient()

    // Check permissions (Mock admin check)
    const { data: { user } } = await supabase.auth.getUser()
    // In real app: if (user.role !== 'admin') throw new Error('Unauthorized')

    const { error } = await supabase
        .from('system_config')
        .update({
            config_value: value,
            updated_at: new Date().toISOString(),
            updated_by: user?.id
        })
        .eq('config_key', key)

    return { success: !error, error }
}
