-- =============================================
-- GAMIFICATION SYSTEM
-- Levels, XP, Badges, and Achievements
-- =============================================

-- Student Levels and XP Tracking
CREATE TABLE IF NOT EXISTS student_levels (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID REFERENCES profiles(id) ON DELETE CASCADE UNIQUE,
    
    -- Current Status
    current_level INT DEFAULT 1 CHECK (current_level >= 1),
    current_xp INT DEFAULT 0 CHECK (current_xp >= 0),
    total_xp INT DEFAULT 0 CHECK (total_xp >= 0),
    xp_to_next_level INT DEFAULT 100 CHECK (xp_to_next_level > 0),
    
    -- Progression Tracking
    levels_gained_today INT DEFAULT 0,
    last_level_up_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- XP Events Log (for analytics and transparency)
CREATE TABLE IF NOT EXISTS xp_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    
    -- Event Details
    event_type TEXT CHECK (event_type IN (
        'QUESTION_CORRECT',
        'QUESTION_WRONG',
        'STREAK_BONUS',
        'HOMEWORK_COMPLETE',
        'PERFECT_SCORE',
        'LEVEL_UP',
        'DAILY_LOGIN',
        'MASTERY_ACHIEVED',
        'FIRST_ATTEMPT',
        'SPEED_BONUS'
    )) NOT NULL,
    
    xp_earned INT NOT NULL,
    metadata JSONB DEFAULT '{}',
    
    -- Context
    related_lesson_id INT REFERENCES lessons(id) ON DELETE SET NULL,
    related_homework_id UUID,
    
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Badge Definitions (Master list of all possible badges)
CREATE TABLE IF NOT EXISTS badges (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    
    -- Badge Info
    badge_key TEXT UNIQUE NOT NULL, -- e.g., 'streak_master_7'
    name TEXT NOT NULL,
    description TEXT,
    icon TEXT, -- emoji or icon name
    
    -- Criteria
    criteria_type TEXT CHECK (criteria_type IN (
        'STREAK',
        'TOTAL_XP',
        'HOMEWORK_COUNT',
        'MASTERY_COUNT',
        'LEVEL',
        'PERFECT_SCORES',
        'SPEED',
        'CONSISTENCY'
    )) NOT NULL,
    
    criteria_value JSONB NOT NULL, -- e.g., {"count": 7} for 7-day streak
    
    -- Rarity
    rarity TEXT CHECK (rarity IN (
        'COMMON',
        'RARE',
        'EPIC',
        'LEGENDARY'
    )) DEFAULT 'COMMON',
    
    -- Display Order
    display_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Student Badge Awards (Many-to-Many)
CREATE TABLE IF NOT EXISTS student_badges (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    badge_id UUID REFERENCES badges(id) ON DELETE CASCADE,
    
    earned_at TIMESTAMPTZ DEFAULT NOW(),
    is_displayed BOOLEAN DEFAULT TRUE, -- Allow students to show/hide badges
    
    UNIQUE(student_id, badge_id)
);

-- =============================================
-- INDEXES
-- =============================================

CREATE INDEX IF NOT EXISTS idx_student_levels_lookup ON student_levels(student_id);
CREATE INDEX IF NOT EXISTS idx_xp_events_student ON xp_events(student_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_xp_events_type ON xp_events(event_type);
CREATE INDEX IF NOT EXISTS idx_student_badges_lookup ON student_badges(student_id);
CREATE INDEX IF NOT EXISTS idx_badges_rarity ON badges(rarity, display_order);

-- =============================================
-- ROW LEVEL SECURITY
-- =============================================

ALTER TABLE student_levels ENABLE ROW LEVEL SECURITY;
ALTER TABLE xp_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_badges ENABLE ROW LEVEL SECURITY;

-- Students can view/update their own levels
CREATE POLICY "Students manage own levels"
ON student_levels FOR ALL USING (auth.uid() = student_id);

-- Students can view their own XP events
CREATE POLICY "Students view own xp events"
ON xp_events FOR SELECT USING (auth.uid() = student_id);

-- Everyone can view badge definitions
CREATE POLICY "Badges viewable by authenticated"
ON badges FOR SELECT USING (auth.role() = 'authenticated');

-- Students view own earned badges
CREATE POLICY "Students view own badges"
ON student_badges FOR SELECT USING (auth.uid() = student_id);

-- =============================================
-- SEED DEFAULT BADGES
-- =============================================

INSERT INTO badges (badge_key, name, description, icon, criteria_type, criteria_value, rarity, display_order) VALUES
-- Streak Badges
('streak_3', 'Getting Started', 'Practice 3 days in a row', '🔥', 'STREAK', '{"count": 3}', 'COMMON', 1),
('streak_7', 'Week Warrior', 'Practice 7 days in a row', '⚡', 'STREAK', '{"count": 7}', 'RARE', 2),
('streak_14', 'Fortnight Champion', 'Practice 14 days in a row', '💪', 'STREAK', '{"count": 14}', 'EPIC', 3),
('streak_30', 'Monthly Master', 'Practice 30 days in a row', '👑', 'STREAK', '{"count": 30}', 'LEGENDARY', 4),

-- Level Badges
('level_5', 'Rising Star', 'Reach level 5', '⭐', 'LEVEL', '{"level": 5}', 'COMMON', 10),
('level_10', 'Knowledge Seeker', 'Reach level 10', '🌟', 'LEVEL', '{"level": 10}', 'RARE', 11),
('level_25', 'Expert Learner', 'Reach level 25', '✨', 'LEVEL', '{"level": 25}', 'EPIC', 12),
('level_50', 'Grand Master', 'Reach level 50', '💫', 'LEVEL', '{"level": 50}', 'LEGENDARY', 13),

-- Mastery Badges
('mastery_1', 'First Master', 'Master your first topic', '🎯', 'MASTERY_COUNT', '{"count": 1}', 'COMMON', 20),
('mastery_5', 'Multi-talented', 'Master 5 topics', '🎪', 'MASTERY_COUNT', '{"count": 5}', 'RARE', 21),
('mastery_10', 'Knowledge Collector', 'Master 10 topics', '📚', 'MASTERY_COUNT', '{"count": 10}', 'EPIC', 22),
('mastery_25', 'Encyclopedia', 'Master 25 topics', '🏆', 'MASTERY_COUNT', '{"count": 25}', 'LEGENDARY', 23),

-- Perfect Score Badges
('perfect_1', 'Perfectionist', 'Score 100% on homework', '💯', 'PERFECT_SCORES', '{"count": 1}', 'COMMON', 30),
('perfect_5', 'Ace Student', 'Score 100% on 5 homeworks', '🎓', 'PERFECT_SCORES', '{"count": 5}', 'RARE', 31),
('perfect_10', 'Flawless', 'Score 100% on 10 homeworks', '💎', 'PERFECT_SCORES', '{"count": 10}', 'EPIC', 32),

-- XP Badges
('xp_1000', 'XP Collector', 'Earn 1,000 total XP', '💰', 'TOTAL_XP', '{"xp": 1000}', 'COMMON', 40),
('xp_5000', 'XP Hoarder', 'Earn 5,000 total XP', '💸', 'TOTAL_XP', '{"xp": 5000}', 'RARE', 41),
('xp_10000', 'XP Millionaire', 'Earn 10,000 total XP', '💵', 'TOTAL_XP', '{"xp": 10000}', 'EPIC', 42),

-- Homework Badges
('homework_10', 'Homework Hero', 'Complete 10 homeworks', '📝', 'HOMEWORK_COUNT', '{"count": 10}', 'COMMON', 50),
('homework_25', 'Dedicated Student', 'Complete 25 homeworks', '📖', 'HOMEWORK_COUNT', '{"count": 25}', 'RARE', 51),
('homework_50', 'Homework Legend', 'Complete 50 homeworks', '📜', 'HOMEWORK_COUNT', '{"count": 50}', 'EPIC', 52)

ON CONFLICT (badge_key) DO NOTHING;

-- =============================================
-- COMMENTS
-- =============================================

COMMENT ON TABLE student_levels IS 'Tracks student XP and level progression';
COMMENT ON TABLE xp_events IS 'Logs all XP-earning events for transparency and analytics';
COMMENT ON TABLE badges IS 'Master list of all available badges and achievements';
COMMENT ON TABLE student_badges IS 'Tracks which badges each student has earned';
