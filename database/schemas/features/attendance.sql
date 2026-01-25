-- Table A: Session Attendance Logs (Raw Data)
create table if not exists session_attendance_logs (
  id uuid default gen_random_uuid() primary key,
  session_id uuid references live_sessions(id) on delete cascade,
  student_id uuid references profiles(id) on delete cascade,
  join_time timestamp with time zone default now(),
  last_active_at timestamp with time zone default now(),
  total_active_minutes numeric default 0,
  interactions_count integer default 0,
  unique(session_id, student_id)
);

-- Table B: Final Attendance Records (The Ledger)
create table if not exists attendance_records (
  id uuid default gen_random_uuid() primary key,
  session_id uuid references live_sessions(id) on delete cascade,
  student_id uuid references profiles(id) on delete cascade,
  date date default CURRENT_DATE,
  status text check (status in ('PRESENT', 'ABSENT', 'LATE', 'EXCUSED')),
  percentage_active numeric default 0,
  interactions_count integer default 0,
  created_at timestamp with time zone default now(),
  unique(session_id, student_id)
);

-- RLS
alter table session_attendance_logs enable row level security;
alter table attendance_records enable row level security;

-- Policies
create policy "Attendance logs visible to student and teacher"
  on session_attendance_logs for select
  using (
    auth.uid() = student_id or 
    exists (select 1 from live_sessions where id = session_id and teacher_id = auth.uid())
  );

create policy "System can insert logs"
  on session_attendance_logs for insert
  with check (true); 

create policy "System/Student can update logs"
  on session_attendance_logs for update
  using (auth.uid() = student_id);

create policy "Attendance records visible to class"
  on attendance_records for select
  using (
      auth.uid() = student_id or 
      exists (select 1 from live_sessions where id = session_id and teacher_id = auth.uid())
  );
