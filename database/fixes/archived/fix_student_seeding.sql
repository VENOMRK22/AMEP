-- =============================================
-- FIX MOCK STUDENT SEEDING
-- Run this in Supabase SQL Editor
-- =============================================

-- 1. Drop the Foreign Key constraint on profiles.id
-- This constraint prevents creating "mock" students who don't have a real Supabase Auth account.
-- We use a DO block to safely find and drop the constraint by checking the column 'id'.

DO $$
DECLARE
    fk_name text;
BEGIN
    SELECT tc.constraint_name INTO fk_name
    FROM information_schema.table_constraints AS tc
    JOIN information_schema.key_column_usage AS kcu
      ON tc.constraint_name = kcu.constraint_name
    WHERE tc.table_name = 'profiles' 
      AND tc.constraint_type = 'FOREIGN KEY'
      AND kcu.column_name = 'id'
    LIMIT 1;

    IF fk_name IS NOT NULL THEN
        RAISE NOTICE 'Dropping Foreign Key constraint: %', fk_name;
        EXECUTE 'ALTER TABLE profiles DROP CONSTRAINT ' || fk_name;
    ELSE
        RAISE NOTICE 'No Foreign Key constraint found on profiles.id';
    END IF;
END $$;


-- 2. Re-apply Permissions (just to be sure)
-- Usage: Allow teachers (authenticated users) to create 'student' profiles and add them to classes

DROP POLICY IF EXISTS "Allow creating student profiles" ON profiles;

CREATE POLICY "Allow creating student profiles" ON profiles
FOR INSERT TO authenticated
WITH CHECK (role = 'student');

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

-- 3. Verify the changes
SELECT constraint_name, table_name 
FROM information_schema.table_constraints 
WHERE table_name = 'profiles' AND constraint_type = 'FOREIGN KEY';
