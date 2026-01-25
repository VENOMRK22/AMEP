-- Add progress column to project_teams if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'project_teams' AND column_name = 'progress') THEN
        ALTER TABLE project_teams ADD COLUMN progress NUMERIC DEFAULT 0;
    END IF;
END $$;

-- Create task_history table
CREATE TABLE IF NOT EXISTS task_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    team_id UUID REFERENCES project_teams(id) ON DELETE CASCADE,
    task_id UUID REFERENCES team_tasks(id) ON DELETE CASCADE,
    old_status TEXT,
    new_status TEXT,
    changed_by UUID REFERENCES profiles(id),
    task_title TEXT,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE task_history ENABLE ROW LEVEL SECURITY;

-- RLS Policies for task_history
CREATE POLICY "Team members can view history"
  ON task_history FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM team_members tm
      WHERE tm.team_id = task_history.team_id
      AND tm.student_id = auth.uid()
    )
    OR
    EXISTS (
      SELECT 1 FROM project_teams pt
      JOIN projects p ON pt.project_id = p.id
      WHERE pt.id = task_history.team_id
      AND p.created_by = auth.uid()
    )
  );

CREATE POLICY "Team members can insert history"
  ON task_history FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM team_members tm
      WHERE tm.team_id = task_history.team_id
      AND tm.student_id = auth.uid()
    )
  );

-- Index for performance
CREATE INDEX IF NOT EXISTS idx_task_history_team ON task_history(team_id);
CREATE INDEX IF NOT EXISTS idx_task_history_task ON task_history(task_id);
