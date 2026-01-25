-- Create live_session_messages table
create table if not exists live_session_messages (
  id uuid default gen_random_uuid() primary key,
  session_id uuid references live_sessions(id) on delete cascade not null,
  user_id uuid references profiles(id) on delete cascade not null,
  full_name text not null,
  content text not null,
  is_system boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Indexes for performance
create index idx_chat_session_id on live_session_messages(session_id);
create index idx_chat_created_at on live_session_messages(created_at);

-- Enable RLS
alter table live_session_messages enable row level security;

-- Policies

-- 1. Everyone in the session (teacher + enrolled students) can view messages
-- Simplified: If you can view the session, you can view its chat
create policy "View messages"
  on live_session_messages for select
  using (
    exists (
      select 1 from live_sessions
      where id = live_session_messages.session_id
      -- Logic reuse: Teachers or Class Members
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

-- 2. Participants can insert messages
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

-- Enable Realtime for this table
alter publication supabase_realtime add table live_session_messages;
