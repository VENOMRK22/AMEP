-- Create live_sessions table
create table if not exists live_sessions (
  id uuid default gen_random_uuid() primary key,
  teacher_id uuid references profiles(id) not null,
  session_code text unique not null,
  status text check (status in ('active', 'ended')) default 'active',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table live_sessions enable row level security;

-- Policies
create policy "Public sessions are viewable by everyone"
  on live_sessions for select
  using (true);

create policy "Teachers can insert their own sessions"
  on live_sessions for insert
  with check (auth.uid() = teacher_id);

create policy "Teachers can update their own sessions"
  on live_sessions for update
  using (auth.uid() = teacher_id);
