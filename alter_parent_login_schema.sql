-- =============================================
-- PARENT LOGIN SCHEMA UPDATE
-- =============================================
-- This script aligns the database schema with the frontend parent login logic.
-- It handles:
-- 1. Table creation (parent_student_links)
-- 2. Profile updates (parent_code, role check)
-- 3. Security (RLS policies)
-- 4. Helper Functions (verify_parent_code)
-- 5. Automation (handle_new_user trigger)

BEGIN;

-- 1. FIX ROLE CONSTRAINT
-- Allow 'parent' role in the profiles table
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_role_check;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_role_check 
  CHECK (role IN ('student', 'teacher', 'admin', 'parent'));

-- 2. ENSURE PARENT CODE COLUMN EXISTS
-- Add parent_code column to profiles for STUDENTS (to share with parents)
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'parent_code') THEN
        ALTER TABLE public.profiles ADD COLUMN parent_code text UNIQUE;
    END IF;
END $$;

-- 3. CREATE PARENT_STUDENT_LINKS TABLE
CREATE TABLE IF NOT EXISTS parent_student_links (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  parent_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  student_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  created_at timestamp with time zone DEFAULT now(),
  UNIQUE(parent_id, student_id)
);

-- 4. ENABLE RLS FOR LINKS
ALTER TABLE parent_student_links ENABLE ROW LEVEL SECURITY;

-- Drop existing policies to avoid conflicts
DROP POLICY IF EXISTS "Parents can view their links" ON parent_student_links;
DROP POLICY IF EXISTS "Students can view their links" ON parent_student_links;
DROP POLICY IF EXISTS "Parents can insert links" ON parent_student_links;

-- Create Policies
CREATE POLICY "Parents can view their links"
ON parent_student_links FOR SELECT
USING (auth.uid() = parent_id);

CREATE POLICY "Students can view their links"
ON parent_student_links FOR SELECT
USING (auth.uid() = student_id);

-- Allow system/parents to insert (essential for the trigger or manual link)
CREATE POLICY "Parents can insert links"
ON parent_student_links FOR INSERT
WITH CHECK (auth.uid() = parent_id);

-- 5. CREATE VERIFICATION RPC
-- Used by the Signup form to validate the code before submitting
CREATE OR REPLACE FUNCTION verify_parent_code(p_code text)
RETURNS TABLE (student_id uuid, student_name text)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT id, full_name
  FROM profiles
  WHERE parent_code = p_code
  LIMIT 1;
END;
$$;

GRANT EXECUTE ON FUNCTION verify_parent_code(text) TO anon, authenticated, service_role;

-- 6. UPDATE USER CREATION TRIGGER
-- Automatically links parent to student upon signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  v_student_id uuid;
BEGIN
  -- Insert the basic profile
  INSERT INTO public.profiles (id, full_name, role)
  VALUES (new.id, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'role');

  -- Logic: If role is parent and connection_code is provided
  IF (new.raw_user_meta_data->>'role' = 'parent') AND (new.raw_user_meta_data->>'connection_code' IS NOT NULL) THEN
      
      -- Find the student by code
      SELECT id INTO v_student_id
      FROM profiles
      WHERE parent_code = (new.raw_user_meta_data->>'connection_code');
      
      -- If student found, create the link
      IF v_student_id IS NOT NULL THEN
          INSERT INTO parent_student_links (parent_id, student_id)
          VALUES (new.id, v_student_id);
      END IF;
  END IF;

  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

COMMIT;
