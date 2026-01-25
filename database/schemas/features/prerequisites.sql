CREATE TABLE IF NOT EXISTS lesson_prerequisites (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lesson_id INT REFERENCES lessons(id) ON DELETE CASCADE,
    prerequisite_lesson_id INT REFERENCES lessons(id) ON DELETE CASCADE,
    required_mastery_threshold NUMERIC(5,2) DEFAULT 70.0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(lesson_id, prerequisite_lesson_id),
    CHECK (lesson_id != prerequisite_lesson_id) -- Prevent self-reference
);

CREATE INDEX idx_prerequisites ON lesson_prerequisites(lesson_id);

ALTER TABLE lesson_prerequisites ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Prerequisites viewable by authenticated"
ON lesson_prerequisites FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Prerequisites editable by teachers only"
ON lesson_prerequisites FOR ALL USING (
    EXISTS (
        SELECT 1 FROM profiles
        WHERE id = auth.uid() AND role = 'teacher'
    )
);
