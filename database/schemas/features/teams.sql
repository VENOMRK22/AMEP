-- TEAM SUGGESTIONS SCHEMA

create table if not exists team_suggestions (
  id uuid primary key default gen_random_uuid(),
  team_id uuid references project_teams(id) on delete cascade,
  teacher_id uuid references profiles(id),
  suggestion text not null,
  created_at timestamptz default now()
);

-- Enable RLS
alter table team_suggestions enable row level security;

-- Policies
create policy "Everyone can read suggestions"
  on team_suggestions for select
  using (true);

create policy "Teachers can insert suggestions"
  on team_suggestions for insert
  with check (auth.uid() = teacher_id);

-- Optional: Realtime
alter publication supabase_realtime add table team_suggestions;
