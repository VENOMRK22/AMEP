-- =================================================================
-- FIX: Allow 'admin' role to VIEW ALL data for Analytics
-- Run this in Supabase SQL Editor
-- =================================================================

-- 1. Student Mastery
create policy "Admins can view all mastery"
on student_mastery for select
using (
  exists (
    select 1 from profiles
    where profiles.id = auth.uid() and profiles.role = 'admin'
  )
);

-- 2. Homework Sets
create policy "Admins can view all homework"
on homework_sets for select
using (
  exists (
    select 1 from profiles
    where profiles.id = auth.uid() and profiles.role = 'admin'
  )
);

-- 3. Student Streaks
create policy "Admins can view all streaks"
on student_streaks for select
using (
  exists (
    select 1 from profiles
    where profiles.id = auth.uid() and profiles.role = 'admin'
  )
);

-- 4. Session Participants (Just in case, though it was public)
-- If "Participants can be viewed by everyone" exists, this is redundant but safe.
-- create policy "Admins can view all participants"
-- on session_participants for select
-- using (
--   exists (
--     select 1 from profiles
--     where profiles.id = auth.uid() and profiles.role = 'admin'
--   )
-- );

-- 5. Activity Logs (Detail view might need this later)
create policy "Admins can view all activity logs"
on activity_logs for select
using (
  exists (
    select 1 from profiles
    where profiles.id = auth.uid() and profiles.role = 'admin'
  )
);
