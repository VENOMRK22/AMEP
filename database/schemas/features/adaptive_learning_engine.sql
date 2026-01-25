-- =============================================
-- ADAPTIVE LEARNING ENGINE SCHEMA
-- =============================================

-- 1. Create questions table
CREATE TABLE IF NOT EXISTS questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lesson_id INT REFERENCES lessons(id) ON DELETE CASCADE,
    
    -- Content
    content TEXT NOT NULL,
    options JSONB NOT NULL, -- Array of strings e.g. ["Option A", "Option B", ...]
    correct_answer TEXT NOT NULL, -- The text of the correct option
    explanation TEXT,
    
    -- Metadata
    difficulty TEXT CHECK (difficulty IN ('easy', 'medium', 'hard')),
    bloom_level TEXT, -- e.g. 'remember', 'understand', 'apply', 'analyze', 'evaluate', 'create'
    source TEXT DEFAULT 'MANUAL', -- 'MANUAL', 'AI_GENERATED', 'TEACHER'
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Constraint: Avoid exact duplicate questions for the same lesson? 
    -- Hard to enforce on text content, but we can index it.
    CONSTRAINT check_options_array CHECK (jsonb_typeof(options) = 'array')
);

-- 2. Create student_responses table
CREATE TABLE IF NOT EXISTS student_responses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    question_id UUID REFERENCES questions(id) ON DELETE CASCADE,
    
    selected_answer TEXT,
    is_correct BOOLEAN DEFAULT false,
    
    attempted_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Enable RLS
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_responses ENABLE ROW LEVEL SECURITY;

-- 4. RLS Policies

-- Questions: Viewable by all authenticated users (Students & Teachers)
CREATE POLICY "Authenticated users can view questions"
  ON questions FOR SELECT
  USING (auth.role() = 'authenticated');

-- Questions: Insertable? 
-- Ideally only by Service Role (AI) or Teachers.
-- For now, let's assume the Server Action uses Service Role to bypass RLS for insertion.
-- Providing a policy for teachers if needed later.

-- Student Responses: Users can view their own
CREATE POLICY "Users can view own responses"
  ON student_responses FOR SELECT
  USING (auth.uid() = student_id);

-- Student Responses: Users can insert their own
CREATE POLICY "Users can insert own responses"
  ON student_responses FOR INSERT
  WITH CHECK (auth.uid() = student_id);

-- 5. Indexes
CREATE INDEX IF NOT EXISTS idx_questions_lesson_difficulty ON questions(lesson_id, difficulty);
CREATE INDEX IF NOT EXISTS idx_student_responses_student ON student_responses(student_id);
CREATE INDEX IF NOT EXISTS idx_student_responses_question ON student_responses(question_id);
