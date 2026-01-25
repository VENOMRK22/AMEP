-- Polls Table
create table if not exists polls (
  id uuid default gen_random_uuid() primary key,
  session_id uuid references live_sessions(id) on delete cascade not null,
  question text not null,
  options jsonb not null, -- Array of strings e.g. ["A", "B", "C"]
  correct_option integer, -- Optional index of correct answer
  is_active boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Poll Responses Table
create table if not exists poll_responses (
  id uuid default gen_random_uuid() primary key,
  poll_id uuid references polls(id) on delete cascade not null,
  user_id uuid references auth.users(id) not null,
  selected_option integer not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(poll_id, user_id) -- One vote per student per poll
);

-- RLS Policies

-- Enable RLS
alter table polls enable row level security;
alter table poll_responses enable row level security;

-- Polls: Everyone can read active polls for their session (simplified: everyone auth'd can read for now)
create policy "Anyone can read polls"
  on polls for select
  using (true);

-- Polls: Only teachers (or open for alpha) can create/update
create policy "Anyone can create polls"
  on polls for insert
  with check (auth.uid() is not null);

create policy "Anyone can update polls"
  on polls for update
  using (auth.uid() is not null);

-- Responses: Students can insert their own response
create policy "Students can vote"
  on poll_responses for insert
  with check (auth.uid() = user_id);

-- Responses: Everyone (Teacher) can read responses
create policy "Anyone can read responses"
  on poll_responses for select
  using (true);
