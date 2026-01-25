-- 1. Clean up indexes explicitly first (to avoid 42P07 error)
DROP INDEX IF EXISTS idx_chat_session_id;
DROP INDEX IF EXISTS idx_chat_created_at;

-- 2. Clean up table (Cascades to policies/triggers)
DROP TABLE IF EXISTS live_session_messages CASCADE;

-- 3. Recreate Table
create table live_session_messages (
  id uuid default gen_random_uuid() primary key,
  session_id uuid references live_sessions(id) on delete cascade not null,
  user_id uuid references profiles(id) on delete cascade not null,
  full_name text not null,
  content text not null,
  is_system boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. Recreate Indexes (Now safe)
create index idx_chat_session_id on live_session_messages(session_id);
create index idx_chat_created_at on live_session_messages(created_at);

-- 5. Enable RLS
alter table live_session_messages enable row level security;

-- 6. Recreate Policies

-- View Policy
create policy "View messages"
  on live_session_messages for select
  using (
    exists (
      select 1 from live_sessions
      where id = live_session_messages.session_id
      and (
        teacher_id = auth.uid()
        or exists (
            select 1 from class_members 
            where class_members.class_id = live_sessions.class_id 
            and class_members.user_id = auth.uid()
        )
      )
    )
  );

-- Insert Policy
create policy "Insert messages"
  on live_session_messages for insert
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from live_sessions
      where id = session_id
      and (
        teacher_id = auth.uid()
        or exists (
            select 1 from class_members 
            where class_members.class_id = live_sessions.class_id 
            and class_members.user_id = auth.uid()
        )
      )
    )
  );

-- 7. Realtime Publication (Ignore error if already added)
do $$
begin
  alter publication supabase_realtime add table live_session_messages;
exception when others then
  raise notice 'Table might already be in publication, skipping...';
end;
$$;

-- 8. CRITICAL: Force Schema Cache Reload
NOTIFY pgrst, 'reload config';
