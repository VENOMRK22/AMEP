-- =============================================
-- ADAPTIVE LEARNING COMPLETE SCHEMA
-- Strict adherence to 'Part 1: The Foundation' requirements
-- =============================================

-- 0. Clean up old tables (Schema Change)
DROP TABLE IF EXISTS student_responses CASCADE; -- Renamed to activity_logs
DROP TABLE IF EXISTS activity_logs CASCADE;
DROP TABLE IF EXISTS student_mastery CASCADE;
DROP TABLE IF EXISTS questions CASCADE;

-- 1. The Question Bank Table
-- Acts as a smart repository with metadata for the algorithm.
CREATE TABLE IF NOT EXISTS questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lesson_id INT REFERENCES lessons(id) ON DELETE CASCADE,
    
    -- Core Content
    content TEXT NOT NULL,
    options JSONB NOT NULL, -- Array of strings
    correct_answer TEXT NOT NULL,
    explanation TEXT,
    
    -- Metadata Columns (Crucial for Algorithm)
    difficulty_level NUMERIC(3,1) CHECK (difficulty_level BETWEEN 0.1 AND 1.0), -- 0.1 (Easiest) to 1.0 (Hardest)
    blooms_taxonomy TEXT CHECK (blooms_taxonomy IN ('Recall', 'Understand', 'Apply', 'Analyze', 'Evaluate', 'Create')),
    
    source TEXT DEFAULT 'AI_GENERATED',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. The Student Mastery Table (The Scorecard)
-- Tracks progress per Student + Topic pair.
CREATE TABLE IF NOT EXISTS student_mastery (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    lesson_id INT REFERENCES lessons(id) ON DELETE CASCADE,
    
    -- Tracking Metrics
    current_mastery_score NUMERIC(5,2) DEFAULT 0 CHECK (current_mastery_score BETWEEN 0 AND 100),
    streak_count INT DEFAULT 0, -- Correct answers in a row
    total_attempts INT DEFAULT 0,
    
    -- Phase 1: Decay & Ghost Hunter
    decay_factor NUMERIC(3,2) DEFAULT 1.0,
    days_since_practice INT DEFAULT 0,
    ghost_hunter_active BOOLEAN DEFAULT FALSE,
    
    -- Phase 6: Trends
    difficulty_trend NUMERIC(3,2), -- Tracking if student is handling harder questions
    
    last_practiced_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Logical Constraint: Unique per Student + Topic
    UNIQUE(student_id, lesson_id)
);

-- 3. The Activity Log Table (The Black Box Recorder)
-- Records every single attempt for analytics.
CREATE TABLE IF NOT EXISTS activity_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    question_id UUID REFERENCES questions(id) ON DELETE CASCADE,
    
    -- Attempt Details
    is_correct BOOLEAN NOT NULL,
    selected_answer TEXT, -- Track what the student chose
    time_taken INT, -- in seconds
    
    -- Analytics Context
    difficulty_level NUMERIC(3,1), -- Snapshot of difficulty at time of attempt
    lesson_id INT REFERENCES lessons(id) ON DELETE CASCADE,
    bloom_level TEXT, -- e.g. 'Apply', 'Analyze'
    
    attempted_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- SECURITY (RLS) & INDEXES
-- =============================================

ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_mastery ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

-- Questions: Publicly viewable by authenticated users (for fetching)
CREATE POLICY "Questions viewable by authenticated" 
ON questions FOR SELECT USING (auth.role() = 'authenticated');

-- Allow Server Action (running as user) to insert AI generated questions
CREATE POLICY "Questions insertable by authenticated" 
ON questions FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- Mastery: Users view/update own
CREATE POLICY "Users view own mastery" 
ON student_mastery FOR ALL USING (auth.uid() = student_id);

-- Activity Logs: Users insert own, view own
CREATE POLICY "Users insert own logs" 
ON activity_logs FOR INSERT WITH CHECK (auth.uid() = student_id);

CREATE POLICY "Users view own logs" 
ON activity_logs FOR SELECT USING (auth.uid() = student_id);

-- Mastery: Users view/update own
-- We need INSERT/UPDATE policies for upsert to work via Server Action (acting as user)
CREATE POLICY "Users insert own mastery" 
ON student_mastery FOR INSERT WITH CHECK (auth.uid() = student_id);

CREATE POLICY "Users update own mastery" 
ON student_mastery FOR UPDATE USING (auth.uid() = student_id);

-- Indexes for Algorithm Performance
CREATE INDEX IF NOT EXISTS idx_questions_algo ON questions(lesson_id, difficulty_level);
CREATE INDEX IF NOT EXISTS idx_mastery_lookup ON student_mastery(student_id, lesson_id);
