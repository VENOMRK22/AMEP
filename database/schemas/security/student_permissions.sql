-- Allow students to update their own team's progress
-- We need a policy that allows UPDATE on project_teams IF the user is a member of that team.

DROP POLICY IF EXISTS "Team members can update their own team" ON project_teams;

CREATE POLICY "Team members can update their own team"
ON project_teams
FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM team_members tm
    WHERE tm.team_id = project_teams.id
    AND tm.student_id = auth.uid()
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM team_members tm
    WHERE tm.team_id = project_teams.id
    AND tm.student_id = auth.uid()
  )
);
