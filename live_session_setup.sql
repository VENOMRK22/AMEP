-- ==========================================
-- 1. Live Sessions Table (Parent Table)
-- ==========================================

create table if not exists live_sessions (
  id uuid default gen_random_uuid() primary key,
  teacher_id uuid references profiles(id) not null,
  session_code text unique not null,
  status text check (status in ('active', 'ended')) default 'active',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  ended_at timestamp with time zone
);

alter table live_sessions enable row level security;

-- Policies for live_sessions
drop policy if exists "Public sessions are viewable by everyone" on live_sessions;
drop policy if exists "Teachers can insert their own sessions" on live_sessions;
drop policy if exists "Teachers can update their own sessions" on live_sessions;

create policy "Public sessions are viewable by everyone"
  on live_sessions for select
  using (true);

create policy "Teachers can insert their own sessions"
  on live_sessions for insert
  with check (auth.uid() = teacher_id);

create policy "Teachers can update their own sessions"
  on live_sessions for update
  using (auth.uid() = teacher_id);


-- ==========================================
-- 2. Session Participants Table (Child Table)
-- ==========================================

create table if not exists session_participants (
  id uuid default gen_random_uuid() primary key,
  session_id uuid references live_sessions(id) not null,
  user_id uuid references profiles(id) not null,
  joined_at timestamp with time zone default timezone('utc'::text, now()) not null,
  confusion_score numeric default 0,
  updated_at timestamp with time zone default timezone('utc'::text, now()),
  unique (session_id, user_id)
);

alter table session_participants enable row level security;

-- Policies for session_participants
drop policy if exists "Participants can be viewed by everyone" on session_participants;
drop policy if exists "Users can join sessions" on session_participants;
drop policy if exists "Participants can update their own status" on session_participants;
drop policy if exists "Participants can leave their own sessions" on session_participants;

-- Select Policy
create policy "Participants can be viewed by everyone"
  on session_participants for select
  using (true);

-- Insert Policy
create policy "Users can join sessions"
  on session_participants for insert
  with check (auth.uid() = user_id);

-- Update Policy (for confusion score)
create policy "Participants can update their own status"
  on session_participants for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Delete Policy (for leaving)
create policy "Participants can leave their own sessions"
  on session_participants for delete
  using (auth.uid() = user_id);
