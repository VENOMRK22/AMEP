
-- Add status duration tracking
ALTER TABLE live_session_signals 
ADD COLUMN IF NOT EXISTS status_changed_at TIMESTAMPTZ DEFAULT now();

NOTIFY pgrst, 'reload config';
