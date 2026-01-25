-- Add parent_code to profiles
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS parent_code text UNIQUE;

-- Create parent_student_links table
CREATE TABLE IF NOT EXISTS parent_student_links (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  parent_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  student_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  created_at timestamp with time zone DEFAULT now(),
  UNIQUE(parent_id, student_id)
);

-- RLS
ALTER TABLE parent_student_links ENABLE ROW LEVEL SECURITY;

-- 1. Parents can view their links
CREATE POLICY "Parents can view their links"
ON parent_student_links FOR SELECT
USING (auth.uid() = parent_id);

-- 2. Students can view their links (to see if parent connected)
CREATE POLICY "Students can view their links"
ON parent_student_links FOR SELECT
USING (auth.uid() = student_id);

-- 3. System (via server functions) can insert links
-- Since we use supabase client in actions with service role often or regular user?
-- In `signup` action, it runs as invalid user initially? No, we use `supabase.auth.signUp`.
-- The link creation happens AFTER signup. 
-- We might need a "System" policy or use Service Role in the action.
-- For MVP, let's allow authenticated users to insert if they are 'parent' role? 
-- Actually, the secure way is to use SECURITY DEFINER function or Service Role client for linking.
-- Let's stick to Service Role in API for linking, so RLS on Insert isn't strictly needed for public, 
-- but let's add one just in case we use standard client.
-- Parent creates the link during signup/onboarding?
-- If doing it in `signup` server action, we can use `createAdminClient` or similar if we had it.
-- We'll assume usage of `createClient` (standard) so the user is logged in as the new parent.
CREATE POLICY "Parents can insert links"
ON parent_student_links FOR INSERT
WITH CHECK (auth.uid() = parent_id);

-- 4. Allow parents to view student profiles they are linked to
-- We need to update PROFILES policy. 
-- Current profiles policy might be "Users can view own profile".
-- We need: "Users can view profiles of their children".

CREATE POLICY "Parents can view children profiles"
ON profiles FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM parent_student_links
    WHERE parent_id = auth.uid() AND student_id = profiles.id
  )
);
