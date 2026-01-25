-- Projects Table
create table projects (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  driving_question text,
  subject text,
  standard text,
  duration text, -- e.g. "2 Weeks"
  class_id uuid references classes(id) on delete cascade,
  created_by uuid references profiles(id) on delete cascade,
  status text default 'draft', -- draft, published, archived
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Project Milestones (Week 1, Week 2 etc.)
create table project_milestones (
  id uuid default gen_random_uuid() primary key,
  project_id uuid references projects(id) on delete cascade,
  week_number integer not null,
  title text not null,
  description text,
  type text, -- 'research', 'prototyping', 'submission', 'presentation'
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Project Teams
create table project_teams (
  id uuid default gen_random_uuid() primary key,
  project_id uuid references projects(id) on delete cascade,
  name text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Team Members mapping
create table team_members (
  id uuid default gen_random_uuid() primary key,
  team_id uuid references project_teams(id) on delete cascade,
  student_id uuid references profiles(id) on delete cascade,
  role text, -- e.g. 'leader', 'researcher', 'builder' (optional)
  joined_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(team_id, student_id)
);

-- Submissions
create table project_submissions (
  id uuid default gen_random_uuid() primary key,
  milestone_id uuid references project_milestones(id) on delete cascade,
  team_id uuid references project_teams(id) on delete cascade,
  file_url text, -- URL to storage
  link_url text, -- External link
  comments text,
  submitted_by uuid references profiles(id),
  submitted_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Project Grades / Rubric Scores
create table project_grades (
  id uuid default gen_random_uuid() primary key,
  project_id uuid references projects(id) on delete cascade,
  team_id uuid references project_teams(id) on delete cascade,
  student_id uuid references profiles(id), -- Null if team grade
  criteria text, -- e.g. 'Innovation', 'Teamwork', 'Research Depth'
  score numeric, -- 1-5 or similar
  feedback text,
  grader_id uuid references profiles(id), -- Teacher or Peer (if peer review)
  type text default 'teacher', -- 'teacher', 'peer', 'system_adjustment'
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS Policies
alter table projects enable row level security;
alter table project_milestones enable row level security;
alter table project_teams enable row level security;
alter table team_members enable row level security;
alter table project_submissions enable row level security;
alter table project_grades enable row level security;

-- Policies (Simplified for development, refine for production)
-- Projects: Visible to creator (teacher) and class members (students)
create policy "Projects visible to class members and creator"
  on projects for select
  using (
    auth.uid() = created_by or
    exists (
        select 1 from class_members cm
        where cm.class_id = projects.class_id
        and cm.user_id = auth.uid()
    )
  );

create policy "Projects editable by creator"
  on projects for all
  using (auth.uid() = created_by);

-- Teams: Visible to class members
create policy "Teams visible to class"
  on project_teams for select
  using (
    exists (
       select 1 from projects p
       join class_members cm on p.class_id = cm.class_id
       where p.id = project_teams.project_id
       and cm.user_id = auth.uid()
    )
  );
  
create policy "Teams editable by teacher or members"
  on project_teams for all
  using (
      exists (
       select 1 from projects p
       where p.id = project_teams.project_id
       and p.created_by = auth.uid()
    )
  );

-- Team Members
create policy "Team members visible to class"
  on team_members for select
  using (true); -- Simplify for now

create policy "Team members editable by teacher"
  on team_members for all
  using (
     exists (
       select 1 from project_teams pt
       join projects p on pt.project_id = p.id
       where pt.id = team_members.team_id
       and p.created_by = auth.uid()
    )
  );
