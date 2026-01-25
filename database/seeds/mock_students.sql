-- Seed Mock Students for Demo
-- This script creates 20-30 mock students for each existing class
-- Run this in Supabase SQL Editor

DO $$
DECLARE
    class_record RECORD;
    student_count INT;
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
        'Udaya Chandran', 'Ved Kulkarni', 'Yash Tendulkar', 'Zoya Ahuja', 'Akshay Nayak'
    ];
    random_name TEXT;
    roll_prefix TEXT;
BEGIN
    -- Loop through each class
    FOR class_record IN SELECT id, name, standard FROM classes
    LOOP
        -- Random number of students between 20 and 30
        student_count := 20 + floor(random() * 11)::INT;
        
        RAISE NOTICE 'Adding % students to class: %', student_count, class_record.name;
        
        -- Generate roll prefix from class name
        roll_prefix := UPPER(LEFT(REPLACE(class_record.name, ' ', ''), 3));
        
        FOR i IN 1..student_count
        LOOP
            -- Generate new student UUID
            new_student_id := gen_random_uuid();
            
            -- Pick a random name (with suffix to ensure uniqueness)
            random_name := student_names[1 + floor(random() * array_length(student_names, 1))::INT];
            
            -- Create profile entry (simulating a student without auth.users entry)
            INSERT INTO profiles (id, full_name, role, is_onboarded, roll_number, standard)
            VALUES (
                new_student_id,
                random_name,
                'student',
                true,
                roll_prefix || '-' || LPAD(i::TEXT, 3, '0'),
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
    END LOOP;
    
    RAISE NOTICE 'Mock students seeding complete!';
END $$;

-- Verify the seeding
SELECT 
    c.name as class_name,
    c.standard,
    COUNT(cm.user_id) as student_count
FROM classes c
LEFT JOIN class_members cm ON c.id = cm.class_id AND cm.role = 'student'
GROUP BY c.id, c.name, c.standard
ORDER BY c.name;
