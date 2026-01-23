-- =============================================
-- FIX: TEACHER ACCESS TO STUDENT MASTERY DATA
-- Run this in Supabase SQL Editor
-- =============================================

-- 1. Allow teachers to view mastery data for students in their classes
-- Uses class_members table to check if student is in teacher's class
CREATE POLICY "Teachers view student mastery" 
ON student_mastery FOR SELECT 
USING (
    -- Allow if user is a teacher
    EXISTS (
        SELECT 1 FROM profiles p
        WHERE p.id = auth.uid() 
        AND p.role = 'teacher'
    )
    AND
    -- And the student is in one of teacher's classes
    EXISTS (
        SELECT 1 FROM class_members cm
        JOIN classes c ON c.id = cm.class_id
        WHERE cm.user_id = student_mastery.student_id
        AND cm.role = 'student'
        AND c.created_by = auth.uid()
    )
);

-- Verify the policy was created
SELECT policyname, tablename FROM pg_policies WHERE tablename = 'student_mastery';
