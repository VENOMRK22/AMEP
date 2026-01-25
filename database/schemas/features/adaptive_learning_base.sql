-- =============================================
-- ADAPTIVE LEARNING SCHEMA
-- =============================================

-- 1. Create student_mastery table
-- Tracks the student's progress and mastery level for each lesson
CREATE TABLE IF NOT EXISTS student_mastery (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    lesson_id INT REFERENCES lessons(id) ON DELETE CASCADE,
    mastery_score NUMERIC DEFAULT 0 CHECK (mastery_score >= 0 AND mastery_score <= 100),
    questions_attempted INT DEFAULT 0,
    last_practiced_at TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(student_id, lesson_id)
);

-- 2. Enable RLS
ALTER TABLE student_mastery ENABLE ROW LEVEL SECURITY;

-- 3. RLS Policies

-- Policy: Users can view their own mastery records
CREATE POLICY "Users can view own mastery"
  ON student_mastery FOR SELECT
  USING (auth.uid() = student_id);

-- Policy: Teachers can view mastery for students they teach (simplified for now, allows if teacher exists)
-- This might need refining based on strict class membership, but for now let's allow basic teacher access
-- OR we can defer teacher access until the teacher dashboard part.
-- Let's stick to "Users can view own" for now to be safe.

-- Policy: Upserting might happen via Server Actions. 
-- Ideally, we might want to restrict this to only be modifiable by the "System" or specific functions, 
-- but if using client-side or server actions authenticated as user:
CREATE POLICY "Users can update own mastery"
  ON student_mastery FOR ALL
  USING (auth.uid() = student_id)
  WITH CHECK (auth.uid() = student_id);

-- 4. Indexes for performance
CREATE INDEX IF NOT EXISTS idx_student_mastery_student ON student_mastery(student_id);
CREATE INDEX IF NOT EXISTS idx_student_mastery_lesson ON student_mastery(lesson_id);
