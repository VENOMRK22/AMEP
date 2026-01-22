-- 1. Identify and Delete Duplicate Questions
-- Keeps the *oldest* version of a question (by created_at or id) and deletes newer duplicates.
-- This ensures that if you answered the "original", the copies won't show up.

WITH duplicates AS (
    SELECT id
    FROM (
        SELECT 
            id,
            ROW_NUMBER() OVER (
                PARTITION BY content, lesson_id 
                ORDER BY created_at ASC
            ) as row_num
        FROM questions
    ) t
    WHERE t.row_num > 1
)
DELETE FROM questions
WHERE id IN (SELECT id FROM duplicates);

-- 2. (Optional) Clear Logs for the specific student if they want a fresh start
-- To actually fix the "already answered" state if the user wants to retry everything:
-- DELETE FROM activity_logs WHERE student_id = '86e30906-c120-4e6e-b97f-eb4b3cddea3c';
-- DELETE FROM student_mastery WHERE student_id = '86e30906-c120-4e6e-b97f-eb4b3cddea3c';

-- 3. Verify Remaining Count
SELECT count(*) as total_questions, count(DISTINCT content) as unique_content FROM questions;
