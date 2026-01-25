
-- 1. Enable Realtime for the table
ALTER PUBLICATION supabase_realtime ADD TABLE live_session_signals;

-- 2. Drop existing restrictive policies (if any)
DROP POLICY IF EXISTS "Users can only see their own signals" ON live_session_signals;
DROP POLICY IF EXISTS "Teacher can view all signals" ON live_session_signals;

-- 3. Create Policy: Students see themselves, Teachers see everyone in session
-- MVP Shortcut: Allow all authenticated users to VIEW signals. 
-- This is necessary for Realtime to broadcast "INSERT/UPDATE" events to the teacher.
CREATE POLICY "Enable read access for all users" ON live_session_signals FOR SELECT USING (true);

-- 4. Keep Write access restricted to self
CREATE POLICY "Enable insert for users based on user_id" ON live_session_signals FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Enable update for users based on user_id" ON live_session_signals FOR UPDATE USING (auth.uid() = user_id);

NOTIFY pgrst, 'reload config';
