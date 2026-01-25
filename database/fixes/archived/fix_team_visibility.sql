-- =============================================
-- FIX TEAM MEMBER VISIBILITY
-- Run this in Supabase SQL Editor
-- =============================================

-- 1. Ensure Profiles are visible
-- Students need to see names of their teammates
DROP POLICY IF EXISTS "Profiles visible to everyone" ON profiles;
DROP POLICY IF EXISTS "Public profiles are viewable by everyone." ON profiles;

CREATE POLICY "Profiles visible to everyone" ON profiles
FOR SELECT TO authenticated
USING (true);


-- 2. Ensure Team Members are visible
-- Students need to see who is in their team
DROP POLICY IF EXISTS "Team members visible to class" ON team_members;
DROP POLICY IF EXISTS "Team members visible to everyone" ON team_members;

CREATE POLICY "Team members visible to everyone" ON team_members
FOR SELECT TO authenticated
USING (true);


-- 3. Ensure Project Teams are visible
DROP POLICY IF EXISTS "Teams visible to class" ON project_teams;
DROP POLICY IF EXISTS "Teams visible to everyone" ON project_teams;

CREATE POLICY "Teams visible to everyone" ON project_teams
FOR SELECT TO authenticated
USING (true);

-- Verify
SELECT tablename, policyname, cmd, qual 
FROM pg_policies 
WHERE tablename IN ('profiles', 'team_members', 'project_teams');
