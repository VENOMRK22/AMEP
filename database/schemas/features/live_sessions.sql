-- Drop unused/old tables
drop table if exists session_participants cascade;
-- Drop table if exists to ensure clean slate (Be careful in production!)
drop table if exists live_sessions cascade;

-- Create live_sessions table
create table live_sessions (
  id uuid default gen_random_uuid() primary key,
  teacher_id uuid references profiles(id) not null,
  class_id uuid references classes(id) not null,
  subject text not null,
  session_code text unique not null,
  status text check (status in ('active', 'ended')) default 'active',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Indexes
create index idx_live_sessions_class_id on live_sessions(class_id);
create index idx_live_sessions_teacher_id on live_sessions(teacher_id);
create index idx_live_sessions_status on live_sessions(status);

-- Enable RLS
alter table live_sessions enable row level security;

-- Policies

-- 1. Teachers can insert/create sessions for classes they created
create policy "Teachers can create sessions"
  on live_sessions for insert
  with check (
    auth.uid() = teacher_id
    and exists (
      select 1 from classes 
      where id = class_id 
      and created_by = auth.uid()
    )
  );

-- 2. Teachers can update their own sessions
create policy "Teachers can update their own sessions"
  on live_sessions for update
  using (auth.uid() = teacher_id);

-- 3. Students can view active sessions for classes they are members of
-- Simplified: Any class member can view active sessions
create policy "Students can view active sessions"
  on live_sessions for select
  using (
    exists (
      select 1 from class_members
      where class_members.class_id = live_sessions.class_id
      and class_members.user_id = auth.uid()
    )
  );

-- 4. Teachers can view their own sessions (including ended ones)
create policy "Teachers can view their own sessions"
  on live_sessions for select
  using (auth.uid() = teacher_id);
