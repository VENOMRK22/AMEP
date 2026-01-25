
-- Add chat lock control column
ALTER TABLE live_sessions 
ADD COLUMN IF NOT EXISTS is_chat_locked BOOLEAN DEFAULT false;

-- Notify change to ensure Realtime picks it up immediately
NOTIFY pgrst, 'reload config';
