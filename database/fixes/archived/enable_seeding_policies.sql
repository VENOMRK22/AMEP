-- =============================================
-- ENABLE MOCK SEEDING POLICIES
-- Run this in Supabase SQL Editor
-- =============================================

-- 1. Allow authenticated users (teachers) to create student profiles
-- This is necessary so the "create class" action can auto-generate mock students
DROP POLICY IF EXISTS "Allow creating student profiles" ON profiles;

CREATE POLICY "Allow creating student profiles" ON profiles
FOR INSERT TO authenticated
WITH CHECK (role = 'student');

-- 2. Allow class owners to add members to their class
-- This is necessary so the "create class" action can add the mock students to the class
DROP POLICY IF EXISTS "Owners can add members" ON class_members;

CREATE POLICY "Owners can add members" ON class_members
FOR INSERT TO authenticated
WITH CHECK (
    EXISTS (
        SELECT 1 FROM classes 
        WHERE id = class_id 
        AND created_by = auth.uid()
    )
);

-- Verify policies
SELECT tablename, policyname, cmd, qual, with_check 
FROM pg_policies 
WHERE tablename IN ('profiles', 'class_members');
