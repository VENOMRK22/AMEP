-- Create live_session_signals table
create table if not exists live_session_signals (
  id uuid default gen_random_uuid() primary key,
  session_id uuid references live_sessions(id) on delete cascade not null,
  user_id uuid references profiles(id) on delete cascade not null,
  sentiment text check (sentiment in ('green', 'yellow', 'red')) default 'green',
  sentiment_updated_at timestamp with time zone default timezone('utc'::text, now()),
  is_focused boolean default true,
  last_heartbeat_at timestamp with time zone default timezone('utc'::text, now()),
  last_poll_score integer default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(session_id, user_id)
);

-- Indexes for performance
create index idx_signals_session_id on live_session_signals(session_id);
create index idx_signals_user_id on live_session_signals(user_id);

-- Enable RLS
alter table live_session_signals enable row level security;

-- Policies

-- 1. Students can view/insert/update their own signals
create policy "Students can manage their own signals"
  on live_session_signals for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 2. Teachers can view signals for their sessions
create policy "Teachers can view session signals"
  on live_session_signals for select
  using (
    exists (
      select 1 from live_sessions
      where id = live_session_signals.session_id
      and teacher_id = auth.uid()
    )
  );

-- Function to update timestamp on sentiment change
create or replace function update_sentiment_timestamp()
returns trigger as $$
begin
  if new.sentiment is distinct from old.sentiment then
    new.sentiment_updated_at = now();
  end if;
  return new;
end;
$$ language plpgsql;

create trigger update_sentiment_timestamp
  before update on live_session_signals
  for each row
  execute function update_sentiment_timestamp();
