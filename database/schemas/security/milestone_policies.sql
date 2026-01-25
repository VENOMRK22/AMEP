-- Fix for missing RLS policies on project_milestones
-- Without these policies, no one can read or write milestones!

-- 1. Policies for project_milestones
create policy "Milestones visible to project viewers"
  on project_milestones for select
  using (
    exists (
      select 1 from projects p
      left join class_members cm on p.class_id = cm.class_id
      where p.id = project_milestones.project_id
      and (
        p.created_by = auth.uid() -- Creator
        or cm.user_id = auth.uid() -- Class member
      )
    )
  );

create policy "Milestones editable by project creator"
  on project_milestones for all
  using (
    exists (
      select 1 from projects p
      where p.id = project_milestones.project_id
      and p.created_by = auth.uid()
    )
  );

-- 2. Policies for project_submissions (also missing)
create policy "Submissions visible to project viewers"
  on project_submissions for select
  using (
    exists (
      select 1 from project_teams pt
      join projects p on pt.project_id = p.id
      left join class_members cm on p.class_id = cm.class_id
      where pt.id = project_submissions.team_id
      and (
        p.created_by = auth.uid() -- Teacher
        or cm.user_id = auth.uid() -- Student
      )
    )
  );

create policy "Submissions editable by team members"
  on project_submissions for insert
  with check (
    -- Allow if user is member of the team
    exists (
      select 1 from team_members tm
      where tm.team_id = project_submissions.team_id
      and tm.student_id = auth.uid()
    )
  );

-- 3. Policies for project_grades (also missing)
create policy "Grades visible to project viewers"
  on project_grades for select
  using (
    exists (
      select 1 from projects p
      left join class_members cm on p.class_id = cm.class_id
      where p.id = project_grades.project_id
      and (
        p.created_by = auth.uid()
        or cm.user_id = auth.uid()
      )
    )
  );

create policy "Grades editable by teacher"
  on project_grades for all
  using (
    exists (
      select 1 from projects p
      where p.id = project_grades.project_id
      and p.created_by = auth.uid()
    )
  );
