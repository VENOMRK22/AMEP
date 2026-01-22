-- =============================================
-- LESSON RESOURCES SCHEMA
-- Run this in Supabase SQL Editor
-- =============================================

-- Lesson resources table (notes, videos, PDFs, links per lesson per class)
CREATE TABLE IF NOT EXISTS lesson_resources (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lesson_id INT REFERENCES lessons(id) ON DELETE CASCADE,
    class_id UUID REFERENCES classes(id) ON DELETE CASCADE,
    created_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
    resource_type TEXT NOT NULL CHECK (resource_type IN ('drive', 'youtube', 'pdf', 'text')),
    title TEXT NOT NULL,
    content TEXT, -- For text notes (rich HTML) or URLs
    file_path TEXT, -- For uploaded PDFs (Supabase storage path)
    file_name TEXT, -- Original file name for download
    sequence INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_lesson_resources_lesson ON lesson_resources(lesson_id);
CREATE INDEX IF NOT EXISTS idx_lesson_resources_class ON lesson_resources(class_id);
CREATE INDEX IF NOT EXISTS idx_lesson_resources_created_by ON lesson_resources(created_by);

-- Enable RLS
ALTER TABLE lesson_resources ENABLE ROW LEVEL SECURITY;

-- RLS Policies
-- Anyone authenticated can view resources (we filter by class membership in app)
CREATE POLICY "View lesson resources" ON lesson_resources
    FOR SELECT TO authenticated USING (true);

-- Teachers can insert resources for their classes
CREATE POLICY "Teachers add resources" ON lesson_resources
    FOR INSERT TO authenticated WITH CHECK (
        EXISTS (
            SELECT 1 FROM class_members 
            WHERE class_id = lesson_resources.class_id 
            AND user_id = auth.uid() 
            AND role IN ('owner', 'teacher')
            AND status = 'active'
        )
    );

-- Resource creator can update their own resources
CREATE POLICY "Update own resources" ON lesson_resources
    FOR UPDATE TO authenticated USING (created_by = auth.uid());

-- Resource creator or class owner can delete
CREATE POLICY "Delete resources" ON lesson_resources
    FOR DELETE TO authenticated USING (
        created_by = auth.uid() 
        OR EXISTS (
            SELECT 1 FROM classes 
            WHERE id = lesson_resources.class_id 
            AND created_by = auth.uid()
        )
    );


-- =============================================
-- STORAGE BUCKET FOR PDFs
-- Run this separately in Supabase Dashboard > Storage > Create Bucket
-- Bucket name: lesson-files
-- Make it public: false
-- =============================================

-- Storage policies (run in SQL editor after creating bucket)
-- Allow authenticated users to upload to lesson-files bucket
-- insert into storage.buckets (id, name, public) values ('lesson-files', 'lesson-files', false);

-- CREATE POLICY "Allow uploads to lesson-files" ON storage.objects
--     FOR INSERT TO authenticated WITH CHECK (
--         bucket_id = 'lesson-files'
--     );

-- CREATE POLICY "Allow reading lesson-files" ON storage.objects
--     FOR SELECT TO authenticated USING (
--         bucket_id = 'lesson-files'
--     );
