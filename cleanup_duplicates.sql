-- CLEANUP SCRIPT: Remove duplicate profiles based on Full Name
-- Keeps the OLDEST record (first created) and deletes newer duplicates.

DELETE FROM profiles
WHERE id IN (
  SELECT id FROM (
    SELECT id,
           ROW_NUMBER() OVER (PARTITION BY full_name ORDER BY created_at ASC) as rn
    FROM profiles
  ) t
  WHERE t.rn > 1
);

-- Note: This only deletes from 'profiles'. 
-- Due to 'ON DELETE CASCADE' on profiles referencing auth.users usually being the other way around (auth -> profiles),
-- this might just delete the profile data. 
-- Ideally, you should delete from auth.users. 
-- BUT, creating a script to delete from auth.users requires joining auth schema which is restricted.
-- Use the Admin UI 'Delete' button for complete removal of user accounts.
