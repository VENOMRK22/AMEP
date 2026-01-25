-- =============================================
-- ADAPTIVE HOMEWORK SYSTEM SCHEMA
-- Run this in Supabase SQL Editor
-- =============================================

-- 1. Homework Sets Table
-- Each set represents one adaptive homework assignment
CREATE TABLE IF NOT EXISTS homework_sets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    
    -- Topic references for the 60-30-10 rule
    topic_lesson_id INT REFERENCES lessons(id),      -- Main topic (60%)
    review_lesson_id INT REFERENCES lessons(id),     -- Review topic (30%)
    remedial_lesson_id INT REFERENCES lessons(id),   -- Prerequisite topic (10%)
    
    -- Status tracking
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed')),
    total_questions INT DEFAULT 10,
    answered_count INT DEFAULT 0,
    correct_count INT DEFAULT 0,
    
    -- XP and gamification
    xp_earned INT DEFAULT 0,
    
    -- Timing
    created_at TIMESTAMPTZ DEFAULT NOW(),
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    due_date DATE
);

-- 2. Homework Questions Table
-- Individual questions within a homework set
CREATE TABLE IF NOT EXISTS homework_questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    homework_set_id UUID REFERENCES homework_sets(id) ON DELETE CASCADE,
    question_order INT NOT NULL,
    
    -- Question content (AI generated or from bank)
    content TEXT NOT NULL,
    options JSONB NOT NULL,
    correct_answer TEXT NOT NULL,
    explanation TEXT,
    difficulty NUMERIC(3,2) CHECK (difficulty BETWEEN 0.1 AND 1.0),
    lesson_id INT REFERENCES lessons(id),
    
    -- Bucket type for analytics (which part of 60-30-10)
    bucket_type TEXT NOT NULL CHECK (bucket_type IN ('current', 'review', 'remedial')),
    
    -- Response tracking
    student_answer TEXT,
    is_correct BOOLEAN,
    answered_at TIMESTAMPTZ,
    time_taken_seconds INT
);

-- 3. Student Streaks Table (for gamification)
CREATE TABLE IF NOT EXISTS student_streaks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID REFERENCES profiles(id) ON DELETE CASCADE UNIQUE,
    current_streak INT DEFAULT 0,
    longest_streak INT DEFAULT 0,
    last_activity_date DATE,
    total_xp INT DEFAULT 0
);

-- =============================================
-- INDEXES
-- =============================================
CREATE INDEX IF NOT EXISTS idx_homework_sets_student ON homework_sets(student_id);
CREATE INDEX IF NOT EXISTS idx_homework_sets_status ON homework_sets(status);
CREATE INDEX IF NOT EXISTS idx_homework_questions_set ON homework_questions(homework_set_id);
CREATE INDEX IF NOT EXISTS idx_student_streaks_student ON student_streaks(student_id);

-- =============================================
-- ROW LEVEL SECURITY
-- =============================================
ALTER TABLE homework_sets ENABLE ROW LEVEL SECURITY;
ALTER TABLE homework_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_streaks ENABLE ROW LEVEL SECURITY;

-- Homework Sets: Students can view/update their own
CREATE POLICY "Students view own homework" 
ON homework_sets FOR SELECT USING (auth.uid() = student_id);

CREATE POLICY "Students update own homework" 
ON homework_sets FOR UPDATE USING (auth.uid() = student_id);

CREATE POLICY "System can insert homework" 
ON homework_sets FOR INSERT WITH CHECK (auth.uid() = student_id);

-- Teachers can view their students' homework
CREATE POLICY "Teachers view student homework" 
ON homework_sets FOR SELECT USING (
    EXISTS (
        SELECT 1 FROM class_members cm
        JOIN classes c ON c.id = cm.class_id
        WHERE cm.user_id = homework_sets.student_id
        AND cm.role = 'student'
        AND c.created_by = auth.uid()
    )
);

-- Homework Questions: Same as homework sets
CREATE POLICY "Students view own questions" 
ON homework_questions FOR SELECT USING (
    EXISTS (SELECT 1 FROM homework_sets hs WHERE hs.id = homework_set_id AND hs.student_id = auth.uid())
);

CREATE POLICY "Students update own questions" 
ON homework_questions FOR UPDATE USING (
    EXISTS (SELECT 1 FROM homework_sets hs WHERE hs.id = homework_set_id AND hs.student_id = auth.uid())
);

CREATE POLICY "System can insert questions" 
ON homework_questions FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM homework_sets hs WHERE hs.id = homework_set_id AND hs.student_id = auth.uid())
);

-- Streaks: Students view/update own
CREATE POLICY "Students manage own streaks" 
ON student_streaks FOR ALL USING (auth.uid() = student_id);

-- =============================================
-- VERIFICATION
-- =============================================
SELECT 'Homework schema created successfully!' as result;
