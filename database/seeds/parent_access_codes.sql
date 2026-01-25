-- Generate Parent Codes for existing students
-- This script backfills the 'parent_code' column with unique 6-character strings.

DO $$
DECLARE
    student_rec RECORD;
    new_code TEXT;
    chars TEXT := 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    code_exists BOOLEAN;
BEGIN
    FOR student_rec IN 
        SELECT id FROM profiles WHERE role = 'student' AND parent_code IS NULL
    LOOP
        LOOP
            -- Generate random 6-char code
            new_code := '';
            FOR i IN 1..6 LOOP
                new_code := new_code || substr(chars, floor(random() * length(chars) + 1)::integer, 1);
            END LOOP;

            -- Check for uniqueness
            SELECT EXISTS(SELECT 1 FROM profiles WHERE parent_code = new_code) INTO code_exists;
            
            EXIT WHEN NOT code_exists;
        END LOOP;

        -- Update the profile
        UPDATE profiles 
        SET parent_code = new_code
        WHERE id = student_rec.id;
        
    END LOOP;
    
    RAISE NOTICE 'Parent codes generated for all students.';
END $$;

-- Validation: Show some generated codes
SELECT full_name, role, parent_code 
FROM profiles 
WHERE role = 'student' 
LIMIT 10;
