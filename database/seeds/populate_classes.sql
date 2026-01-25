-- Ensure all classes have at least 20 students
-- This script fills the gap for any class with fewer than 20 students.

DO $$
DECLARE
    class_record RECORD;
    current_count INT;
    needed_count INT;
    i INT;
    new_student_id UUID;
    student_names TEXT[] := ARRAY[
        'Aarav Sharma', 'Aditi Patel', 'Arjun Singh', 'Ananya Gupta', 'Aditya Kumar',
        'Diya Mehta', 'Ishaan Verma', 'Kavya Reddy', 'Krishna Nair', 'Meera Joshi',
        'Neha Agarwal', 'Pranav Desai', 'Priya Iyer', 'Raj Malhotra', 'Riya Kapoor',
        'Rohan Pillai', 'Saanvi Shah', 'Siddharth Das', 'Tanvi Bhat', 'Varun Menon',
        'Vivaan Rao', 'Zara Khan', 'Aisha Ahmed', 'Arnav Bose', 'Avni Choudhury',
        'Dhruv Saxena', 'Eshaan Mathur', 'Gauri Pandey', 'Harsh Tiwari', 'Ira Mukherjee',
        'Kabir Ghosh', 'Lavanya Sinha', 'Manan Bhatt', 'Navya Goyal', 'Ojas Banerjee',
        'Pihu Rastogi', 'Reyansh Jain', 'Reva Khanna', 'Sahil Kaur', 'Tara Bhagat',
        'Udaya Chandran', 'Ved Kulkarni', 'Yash Tendulkar', 'Zoya Ahuja', 'Akshay Nayak',
        'Ishita Sharma', 'Kabir Malhotra', 'Meher Kaur', 'Omkar Patil', 'Rohan Das'
    ];
    random_name TEXT;
    roll_prefix TEXT;
    last_roll_num INT;
BEGIN
    -- Loop through each class
    FOR class_record IN SELECT id, name, standard FROM classes
    LOOP
        -- Count current students
        SELECT COUNT(*) INTO current_count 
        FROM class_members 
        WHERE class_id = class_record.id AND role = 'student';
        
        IF current_count < 20 THEN
            needed_count := 20 - current_count;
            RAISE NOTICE 'Class % (Standard %) has % students. Adding % more...', 
                         class_record.name, class_record.standard, current_count, needed_count;
            
            -- Generate roll prefix from class name
            roll_prefix := UPPER(LEFT(REPLACE(class_record.name, ' ', ''), 3));
            
            -- Get last roll number to avoid duplicates if possible
            SELECT COALESCE(MAX(SUBSTRING(p.roll_number FROM '-([0-9]+)$')::INT), 0) INTO last_roll_num
            FROM profiles p
            JOIN class_members cm ON p.id = cm.user_id
            WHERE cm.class_id = class_record.id;

            FOR i IN 1..needed_count
            LOOP
                -- Generate new student UUID
                new_student_id := gen_random_uuid();
                
                -- Pick a random name
                random_name := student_names[1 + floor(random() * array_length(student_names, 1))::INT];
                
                -- Create profile entry
                INSERT INTO profiles (id, full_name, role, is_onboarded, roll_number, standard)
                VALUES (
                    new_student_id,
                    random_name,
                    'student',
                    true,
                    roll_prefix || '-M' || LPAD((last_roll_num + i)::TEXT, 3, '0'),
                    class_record.standard
                )
                ON CONFLICT (id) DO NOTHING;
                
                -- Add student to class_members
                INSERT INTO class_members (class_id, user_id, role, status)
                VALUES (
                    class_record.id,
                    new_student_id,
                    'student',
                    'active'
                )
                ON CONFLICT DO NOTHING;
            END LOOP;
        ELSE
            RAISE NOTICE 'Class % already has % students. Skipping.', class_record.name, current_count;
        END IF;
    END LOOP;
    
    RAISE NOTICE 'Student population update complete!';
END $$;

-- Verify results
SELECT 
    c.name as class_name,
    c.standard,
    COUNT(cm.user_id) as total_students
FROM classes c
LEFT JOIN class_members cm ON c.id = cm.class_id AND cm.role = 'student'
GROUP BY c.id, c.name, c.standard
ORDER BY total_students ASC;
