-- Allow Teachers to update Student Profiles
-- This is required so teachers can generate/regenerate "Parent Connection Codes"

-- 1. Drop existing policy if it exists to avoid conflicts
DROP POLICY IF EXISTS "Teachers can update student profiles" ON profiles;

-- 2. Create the policy
-- This allows any user with role='teacher' to UPDATE any row where role='student'.
CREATE POLICY "Teachers can update student profiles"
ON profiles
FOR UPDATE
TO authenticated
USING (
    -- The user performing the action must be a teacher
    (SELECT role FROM profiles WHERE id = auth.uid()) = 'teacher'
    AND
    -- The target profile being updated must be a student
    role = 'student'
)
WITH CHECK (
    -- Ensure the role remains 'student' (can't promote them to admin)
    role = 'student'
);

-- Verify
SELECT * FROM pg_policies WHERE tablename = 'profiles';
