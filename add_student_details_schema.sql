-- Add parent_phone_number to profiles table
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'parent_phone_number') THEN
        ALTER TABLE profiles ADD COLUMN parent_phone_number TEXT;
    END IF;
END $$;
