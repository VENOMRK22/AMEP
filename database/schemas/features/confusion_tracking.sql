-- Add confusion_score column
alter table session_participants 
add column if not exists confusion_score numeric default 0;

-- Add updated_at for tracking active status
alter table session_participants 
add column if not exists updated_at timestamp with time zone default timezone('utc'::text, now());
