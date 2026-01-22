-- Create project_team_chat table
CREATE TABLE IF NOT EXISTS project_team_chat (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id UUID REFERENCES project_teams(id) ON DELETE CASCADE,
  sender_id UUID REFERENCES profiles(id),
  content TEXT NOT NULL,
  is_report BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE project_team_chat ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Team chat visible to team members"
  ON project_team_chat FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM team_members tm
      WHERE tm.team_id = project_team_chat.team_id
      AND tm.student_id = auth.uid()
    )
    OR
    EXISTS (
      SELECT 1 FROM project_teams pt
      JOIN projects p ON pt.project_id = p.id
      WHERE pt.id = project_team_chat.team_id
      AND p.created_by = auth.uid()
    )
  );

CREATE POLICY "Team members can insert chat"
  ON project_team_chat FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM team_members tm
      WHERE tm.team_id = project_team_chat.team_id
      AND tm.student_id = auth.uid()
    )
  );

-- Index for performance
CREATE INDEX IF NOT EXISTS idx_chat_team_id ON project_team_chat(team_id);
CREATE INDEX IF NOT EXISTS idx_chat_created_at ON project_team_chat(created_at);
