-- Reliable Active Time Counter with Security Definer (Bypasses RLS)
create or replace function increment_active_time(p_session_id uuid, p_student_id uuid, p_minutes numeric)
returns void as $$
begin
  insert into session_attendance_logs (session_id, student_id, total_active_minutes, last_active_at)
  values (p_session_id, p_student_id, p_minutes, now())
  on conflict (session_id, student_id)
  do update set 
    total_active_minutes = coalesce(session_attendance_logs.total_active_minutes, 0) + p_minutes,
    last_active_at = now();
end;
$$ language plpgsql security definer;
