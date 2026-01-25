-- Allow students to leave (delete their own row)
create policy "Participants can leave their own sessions"
  on session_participants for delete
  using (auth.uid() = user_id);
