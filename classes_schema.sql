-- =============================================
-- CLASSES SCHEMA (FIXED RLS)
-- Run this in Supabase SQL Editor
-- First: DROP existing policies if they exist
-- =============================================

-- Drop existing policies (ignore errors if they don't exist)
DROP POLICY IF EXISTS "Users can view classes they are members of" ON classes;
DROP POLICY IF EXISTS "Teachers can create classes" ON classes;
DROP POLICY IF EXISTS "Owners can update their classes" ON classes;
DROP POLICY IF EXISTS "Owners can delete their classes" ON classes;
DROP POLICY IF EXISTS "Users can view members of their classes" ON class_members;
DROP POLICY IF EXISTS "Users can join classes" ON class_members;
DROP POLICY IF EXISTS "Owners can manage members" ON class_members;
DROP POLICY IF EXISTS "Owners can remove members" ON class_members;
DROP POLICY IF EXISTS "Members can view timetable" ON class_timetable;
DROP POLICY IF EXISTS "Owners can manage timetable" ON class_timetable;

-- Drop tables if recreating (comment out if you have data)
-- DROP TABLE IF EXISTS class_timetable;
-- DROP TABLE IF EXISTS class_members;
-- DROP TABLE IF EXISTS classes;

-- Classes table
CREATE TABLE IF NOT EXISTS classes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  standard TEXT NOT NULL,
  medium TEXT NOT NULL CHECK (medium IN ('english', 'marathi')),
  join_code TEXT UNIQUE NOT NULL,
  created_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Class members (students & teachers)
CREATE TABLE IF NOT EXISTS class_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id UUID REFERENCES classes(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('student', 'teacher', 'owner')),
  subject TEXT,
  roll_number INTEGER,
  status TEXT DEFAULT 'active' CHECK (status IN ('pending', 'active', 'rejected')),
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(class_id, user_id)
);

-- Class timetable
CREATE TABLE IF NOT EXISTS class_timetable (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id UUID REFERENCES classes(id) ON DELETE CASCADE,
  day TEXT NOT NULL CHECK (day IN ('monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday')),
  period INTEGER NOT NULL,
  subject TEXT NOT NULL,
  teacher_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  start_time TIME,
  end_time TIME
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_classes_join_code ON classes(join_code);
CREATE INDEX IF NOT EXISTS idx_class_members_class_id ON class_members(class_id);
CREATE INDEX IF NOT EXISTS idx_class_members_user_id ON class_members(user_id);
CREATE INDEX IF NOT EXISTS idx_class_timetable_class_id ON class_timetable(class_id);

-- Enable RLS
ALTER TABLE classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE class_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE class_timetable ENABLE ROW LEVEL SECURITY;

-- =============================================
-- SIMPLE RLS POLICIES (No recursion)
-- =============================================

-- CLASSES POLICIES
-- Anyone authenticated can view classes (we filter in app logic)
CREATE POLICY "Authenticated users can view classes" ON classes
  FOR SELECT TO authenticated USING (true);

-- Teachers can create classes
CREATE POLICY "Teachers can create classes" ON classes
  FOR INSERT TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'teacher')
  );

-- Owners can update their classes
CREATE POLICY "Owners can update their classes" ON classes
  FOR UPDATE TO authenticated USING (created_by = auth.uid());

-- Owners can delete their classes
CREATE POLICY "Owners can delete their classes" ON classes
  FOR DELETE TO authenticated USING (created_by = auth.uid());


-- CLASS_MEMBERS POLICIES
-- Anyone authenticated can view class members (we filter in app logic)
CREATE POLICY "Authenticated users can view class members" ON class_members
  FOR SELECT TO authenticated USING (true);

-- Users can insert themselves as members
CREATE POLICY "Users can join classes" ON class_members
  FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());

-- Users can update their own membership OR owners can update members
CREATE POLICY "Manage class members" ON class_members
  FOR UPDATE TO authenticated USING (
    user_id = auth.uid() 
    OR EXISTS (SELECT 1 FROM classes WHERE id = class_id AND created_by = auth.uid())
  );

-- Users can leave OR owners can remove members
CREATE POLICY "Leave or remove from class" ON class_members
  FOR DELETE TO authenticated USING (
    user_id = auth.uid()
    OR EXISTS (SELECT 1 FROM classes WHERE id = class_id AND created_by = auth.uid())
  );


-- TIMETABLE POLICIES
-- Anyone authenticated can view timetable
CREATE POLICY "View timetable" ON class_timetable
  FOR SELECT TO authenticated USING (true);

-- Owners can manage timetable
CREATE POLICY "Owners manage timetable" ON class_timetable
  FOR ALL TO authenticated USING (
    EXISTS (SELECT 1 FROM classes WHERE id = class_id AND created_by = auth.uid())
  );
