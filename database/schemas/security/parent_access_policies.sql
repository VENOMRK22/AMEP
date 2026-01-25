-- ENABLE PARENT ACCESS (Fix RLS for Dashboard)
-- This script adds policies to allow parents to view their linked children's data.

BEGIN;

-- 1. FIX PARENT-STUDENT LINK VISIBILITY
-- Parents must be able to see their own links
ALTER TABLE public.parent_student_links ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Parents can view own links" ON public.parent_student_links;
CREATE POLICY "Parents can view own links"
  ON public.parent_student_links FOR SELECT
  USING (auth.uid() = parent_id);

-- 2. ALLOW PARENTS TO VIEW ATTENDANCE
-- Only for students they are linked to
DROP POLICY IF EXISTS "Parents can view linked child attendance" ON public.attendance_records;
CREATE POLICY "Parents can view linked child attendance"
  ON public.attendance_records FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM parent_student_links psl
      WHERE psl.parent_id = auth.uid()
      AND psl.student_id = attendance_records.student_id
    )
  );

-- 3. ALLOW PARENTS TO VIEW MASTERY SCORES
DROP POLICY IF EXISTS "Parents can view linked child mastery" ON public.student_mastery;
CREATE POLICY "Parents can view linked child mastery"
  ON public.student_mastery FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM parent_student_links psl
      WHERE psl.parent_id = auth.uid()
      AND psl.student_id = student_mastery.student_id
    )
  );

-- 4. ALLOW PARENTS TO VIEW STREAKS & HOMEWORK
DROP POLICY IF EXISTS "Parents can view linked child streaks" ON public.student_streaks;
CREATE POLICY "Parents can view linked child streaks"
  ON public.student_streaks FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM parent_student_links psl
      WHERE psl.parent_id = auth.uid()
      AND psl.student_id = student_streaks.student_id
    )
  );
  
DROP POLICY IF EXISTS "Parents can view linked child homework" ON public.homework_sets;
CREATE POLICY "Parents can view linked child homework"
  ON public.homework_sets FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM parent_student_links psl
      WHERE psl.parent_id = auth.uid()
      AND psl.student_id = homework_sets.student_id
    )
  );

COMMIT;
