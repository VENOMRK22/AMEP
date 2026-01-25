-- Student PBL Schema Extensions
-- Run this in Supabase SQL Editor

-- Project notifications for students
CREATE TABLE IF NOT EXISTS project_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  type TEXT DEFAULT 'assignment', -- 'assignment', 'reminder', 'feedback'
  title TEXT,
  message TEXT,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Team chat messages (visible to teacher in monitor center)
CREATE TABLE IF NOT EXISTS team_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id UUID REFERENCES project_teams(id) ON DELETE CASCADE,
  sender_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  is_report BOOLEAN DEFAULT false, -- If true, flagged for teacher attention
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Peer reviews (anonymous to other students, visible to teacher)
CREATE TABLE IF NOT EXISTS peer_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  reviewer_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  reviewee_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  collaboration_score INT CHECK (collaboration_score BETWEEN 1 AND 5),
  contribution_score INT CHECK (contribution_score BETWEEN 1 AND 5),
  communication_score INT CHECK (communication_score BETWEEN 1 AND 5),
  comments TEXT,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE(project_id, reviewer_id, reviewee_id)
);

-- Student task assignments (Kanban cards)
CREATE TABLE IF NOT EXISTS team_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id UUID REFERENCES project_teams(id) ON DELETE CASCADE,
  milestone_id UUID REFERENCES project_milestones(id),
  title TEXT NOT NULL,
  description TEXT,
  assigned_to UUID REFERENCES profiles(id),
  status TEXT DEFAULT 'todo', -- 'todo', 'in_progress', 'review', 'done'
  priority TEXT DEFAULT 'medium', -- 'low', 'medium', 'high'
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE project_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE peer_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_tasks ENABLE ROW LEVEL SECURITY;

-- RLS Policies for project_notifications
CREATE POLICY "Users can view own notifications"
  ON project_notifications FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "System can insert notifications"
  ON project_notifications FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Users can mark own notifications as read"
  ON project_notifications FOR UPDATE
  USING (auth.uid() = user_id);

-- RLS Policies for team_messages
CREATE POLICY "Team members can view messages"
  ON team_messages FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM team_members tm
      WHERE tm.team_id = team_messages.team_id
      AND tm.student_id = auth.uid()
    )
    OR
    EXISTS (
      SELECT 1 FROM project_teams pt
      JOIN projects p ON pt.project_id = p.id
      WHERE pt.id = team_messages.team_id
      AND p.created_by = auth.uid()
    )
  );

CREATE POLICY "Team members can send messages"
  ON team_messages FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM team_members tm
      WHERE tm.team_id = team_messages.team_id
      AND tm.student_id = auth.uid()
    )
  );

-- RLS Policies for peer_reviews
CREATE POLICY "Students can submit peer reviews for their team"
  ON peer_reviews FOR INSERT
  WITH CHECK (
    auth.uid() = reviewer_id
    AND EXISTS (
      SELECT 1 FROM team_members tm1
      JOIN team_members tm2 ON tm1.team_id = tm2.team_id
      JOIN project_teams pt ON tm1.team_id = pt.id
      WHERE tm1.student_id = auth.uid()
      AND tm2.student_id = reviewee_id
      AND pt.project_id = peer_reviews.project_id
    )
  );

CREATE POLICY "Teachers can view all peer reviews for their projects"
  ON peer_reviews FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM projects p
      WHERE p.id = peer_reviews.project_id
      AND p.created_by = auth.uid()
    )
  );

CREATE POLICY "Students can view own submitted reviews"
  ON peer_reviews FOR SELECT
  USING (auth.uid() = reviewer_id);

-- RLS Policies for team_tasks
CREATE POLICY "Team members can view tasks"
  ON team_tasks FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM team_members tm
      WHERE tm.team_id = team_tasks.team_id
      AND tm.student_id = auth.uid()
    )
    OR
    EXISTS (
      SELECT 1 FROM project_teams pt
      JOIN projects p ON pt.project_id = p.id
      WHERE pt.id = team_tasks.team_id
      AND p.created_by = auth.uid()
    )
  );

CREATE POLICY "Team members can create tasks"
  ON team_tasks FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM team_members tm
      WHERE tm.team_id = team_tasks.team_id
      AND tm.student_id = auth.uid()
    )
  );

CREATE POLICY "Team members can update tasks"
  ON team_tasks FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM team_members tm
      WHERE tm.team_id = team_tasks.team_id
      AND tm.student_id = auth.uid()
    )
  );

CREATE POLICY "Team members can delete own tasks"
  ON team_tasks FOR DELETE
  USING (
    created_by = auth.uid()
    OR EXISTS (
      SELECT 1 FROM project_teams pt
      JOIN projects p ON pt.project_id = p.id
      WHERE pt.id = team_tasks.team_id
      AND p.created_by = auth.uid()
    )
  );

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_project_notifications_user ON project_notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_team_messages_team ON team_messages(team_id);
CREATE INDEX IF NOT EXISTS idx_peer_reviews_project ON peer_reviews(project_id);
CREATE INDEX IF NOT EXISTS idx_team_tasks_team ON team_tasks(team_id);
CREATE INDEX IF NOT EXISTS idx_team_tasks_status ON team_tasks(status);
