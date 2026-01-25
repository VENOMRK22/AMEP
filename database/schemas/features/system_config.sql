-- =============================================
-- SYSTEM CONFIGURATION
-- Dynamic settings for the platform logic
-- =============================================

CREATE TABLE IF NOT EXISTS system_config (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    
    -- Key identifier e.g. 'adaptive.decay_rate'
    config_key TEXT UNIQUE NOT NULL,
    
    -- Storing values as JSON allows flexibility (numbers, strings, objects)
    config_value JSONB NOT NULL,
    
    description TEXT,
    category TEXT CHECK (category IN (
        'ADAPTIVE_LEARNING',
        'GAMIFICATION',
        'AT_RISK_DETECTION',
        'GENERAL',
        'FEATURES'
    )),
    
    -- Access Control
    editable_by TEXT CHECK (editable_by IN ('ADMIN', 'TEACHER', 'SYSTEM')) DEFAULT 'ADMIN',
    is_public BOOLEAN DEFAULT FALSE, -- If true, safe to expose to client
    
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    updated_by UUID REFERENCES profiles(id)
);

-- =============================================
-- SEED DEFAULT VALUES
-- =============================================

INSERT INTO system_config (config_key, config_value, description, category, is_public) VALUES
-- Adaptive Learning
('adaptive.decay.rate', '0.0495'::jsonb, 'Exponential decay rate (approx 50% retention at 14 days)', 'ADAPTIVE_LEARNING', false),
('adaptive.mastery.threshold', '80'::jsonb, 'Score considered as "Mastered"', 'ADAPTIVE_LEARNING', true),
('adaptive.ghost_hunter.enabled', 'true'::jsonb, 'Enable Ghost Hunter mechanic for decayed topics', 'ADAPTIVE_LEARNING', true),

-- Gamification
('gamification.xp.daily_limit', '1000'::jsonb, 'Maximum XP a student can earn per day to prevent farming', 'GAMIFICATION', false),
('gamification.streak.grace_period', '24'::jsonb, 'Hours after missed day to repair streak', 'GAMIFICATION', true),

-- Risk Detection
('risk.threshold.high', '60'::jsonb, 'Composite score threshold for High Risk status', 'AT_RISK_DETECTION', false),
('risk.attendance.critical', '70'::jsonb, 'Attendance percentage considered critical', 'AT_RISK_DETECTION', false),

-- Features
('features.pbl.enabled', 'true'::jsonb, 'Enable Project Based Learning module', 'FEATURES', true),
('features.live_poll.enabled', 'true'::jsonb, 'Enable Real-time Polling', 'FEATURES', true)

ON CONFLICT (config_key) DO UPDATE 
SET config_value = EXCLUDED.config_value,
    description = EXCLUDED.description;

-- =============================================
-- RLS
-- =============================================

ALTER TABLE system_config ENABLE ROW LEVEL SECURITY;

-- Everyone can read PUBLIC config (frontend logic)
CREATE POLICY "Public config viewable by everyone" 
ON system_config FOR SELECT USING (is_public = TRUE);

-- Authenticated can read ALL config (backend logic need them)
-- Actually, for security, maybe restrict non-public to Service Role or Admin?
-- For this MVP, let's allow authenticated users to read settings used by server actions.
CREATE POLICY "Auth users view all config" 
ON system_config FOR SELECT USING (auth.role() = 'authenticated');

-- Only Admins can update
-- (Assuming we have an 'admin' role check or specific user list)
-- For now, read-only for most
