-- Allow students to update their own row (for confusion score)
create policy "Participants can update their own status"
  on session_participants for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
