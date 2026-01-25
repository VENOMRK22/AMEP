-- Enable RLS on the realtime messages table (System Table for Channel Auth)
-- Note: usage of realtime.messages depends on Supabase extension version.
-- If this fails, we may need to use a proxy table approach.

DO $$
BEGIN
    -- Only attempt if the 'realtime' schema exists and we have permissions
    -- This is a high-level configuration usually done by superusers.
    
    -- 1. Enable RLS on the Realtime Messages (Virtual Table)
    ALTER TABLE realtime.messages ENABLE ROW LEVEL SECURITY;

    -- 2. Policy: Allow Broadcast for Authenticated Users (Students & Teachers)
    -- Everyone can SEND their confusion score.
    DROP POLICY IF EXISTS "Allow broadcast for authenticated" ON realtime.messages;
    CREATE POLICY "Allow broadcast for authenticated"
    ON realtime.messages
    FOR INSERT
    TO authenticated
    WITH CHECK (
        extension = 'broadcast'
    );

    -- 3. Policy: Allow Presence for Authenticated Users
    -- Everyone can announce they are present.
    DROP POLICY IF EXISTS "Allow presence for authenticated" ON realtime.messages;
    CREATE POLICY "Allow presence for authenticated"
    ON realtime.messages
    FOR INSERT
    TO authenticated
    WITH CHECK (
        extension = 'presence'
    );

    -- 4. CRITICAL: Restrict LISTENING (SELECT) to Teachers for Telemetry
    -- Channel format: 'room_conf_<class_id>'
    -- We assume the 'topic' column holds the channel name.
    DROP POLICY IF EXISTS "Restrict telemetry listening to teachers" ON realtime.messages;
    CREATE POLICY "Restrict telemetry listening to teachers"
    ON realtime.messages
    FOR SELECT
    TO authenticated
    USING (
        -- If it's a generic channel (not telemetry), allow (optional, depending on strictness)
        -- OR strictly for telemetry channels:
        CASE 
            WHEN topic LIKE 'room_conf_%' THEN 
                -- Check if the user is a teacher
                -- We assume 'auth.uid()' maps to a profile with role 'teacher'.
                EXISTS (
                    SELECT 1 FROM public.profiles
                    WHERE id = auth.uid()
                    AND role = 'teacher'
                )
            ELSE
                -- Allow other channels by default or restrict as needed
                true  
        END
    );

END $$;
