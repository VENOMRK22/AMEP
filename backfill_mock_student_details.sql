-- Backfill fake parent phone numbers for profiles that don't have one
-- Generates a random Indian mobile number format

DO $$
DECLARE
    r RECORD;
BEGIN
    FOR r IN 
        SELECT id FROM profiles WHERE parent_phone_number IS NULL
    LOOP
        UPDATE profiles
        SET parent_phone_number = '+91 ' || (9000000000 + floor(random() * 999999999)::bigint)::text
        WHERE id = r.id;
    END LOOP;
END $$;
