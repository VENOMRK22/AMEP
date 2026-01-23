-- Create session_participants table
create table if not exists session_participants (
  id uuid default gen_random_uuid() primary key,
  session_id uuid references live_sessions(id) not null,
  user_id uuid references profiles(id) not null,
  joined_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique (session_id, user_id)
);

-- Enable RLS
alter table session_participants enable row level security;

-- Policies
create policy "Participants can be viewed by everyone"
  on session_participants for select
  using (true);

create policy "Users can join sessions"
  on session_participants for insert
  with check (auth.uid() = user_id);

-- Add 'ended_at' to live_sessions if not existing (optional, but good for tracking)
-- alter table live_sessions add column if not exists ended_at timestamp with time zone;
