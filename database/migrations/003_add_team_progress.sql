-- Add progress column to project_teams if it likely doesn't exist (based on recent code changes)
ALTER TABLE project_teams ADD COLUMN IF NOT EXISTS progress INTEGER DEFAULT 0;

-- Verify
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'project_teams' AND column_name = 'progress';
