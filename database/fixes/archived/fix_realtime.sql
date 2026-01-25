-- Wrap in DO block for exception handling
DO $$
BEGIN
  -- Remove first to ensure clean state
  BEGIN
    alter publication supabase_realtime drop table live_session_messages;
  EXCEPTION WHEN OTHERS THEN
    -- ignore error if it creates issue or doesn't exist
    RAISE NOTICE 'Table was not in publication or could not be removed.';
  END;
END $$;

-- Add it back (outside the block to be simple, or inside)
-- Let's just run these commands directly now that the potential error is handled or we just ignore "drop" failure.
-- Actually, the simplest way to "Force Add" is just:
-- 1. Try to add. If it exists, it might error "already in publication".
-- So let's just use the idempotent approach.

-- ALTER PUBLICATION doesn't have IF NOT EXISTS for tables.
-- So we use a safe block again.

DO $$
BEGIN
  alter publication supabase_realtime add table live_session_messages;
EXCEPTION WHEN unique_violation OR duplicate_object THEN
  RAISE NOTICE 'Table already in publication.';
WHEN OTHERS THEN
  RAISE NOTICE 'Error adding table to publication (might already be there): %', SQLERRM;
END $$;

-- Ensure replica identity (Standard SQL)
alter table live_session_messages replica identity full;

-- Verify
select * from pg_publication_tables where pubname = 'supabase_realtime';
