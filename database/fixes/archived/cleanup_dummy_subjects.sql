-- =============================================
-- CLEANUP DUMMY/DUPLICATE SUBJECTS V2
-- =============================================
-- This script deletes subjects that contain generic placeholder lessons
-- matching the "Chapter X: ..." pattern shown in your screenshots.

DELETE FROM subjects
WHERE id IN (
    SELECT DISTINCT subject_id 
    FROM lessons 
    WHERE name LIKE 'Chapter %: Introduction'
       OR name LIKE 'Chapter %: Core Concepts'
       OR name LIKE 'Chapter %: Advanced Topics'
       OR name LIKE 'Chapter %: Application'
       OR name LIKE 'Chapter %: Project Work'
);

-- Also specifically target the simplified dummy subject names if they exist and aren't the official full names
-- (e.g. deleting 'Science' if 'Science and Technology' exists, but only if it looks like a dummy)
DELETE FROM subjects
WHERE name IN ('History', 'Science', 'Math', 'English') 
  AND id IN (
    SELECT DISTINCT subject_id 
    FROM lessons 
    WHERE name LIKE 'Chapter %' -- Aggressive check for the dummy pattern
);

-- Verify what remains
SELECT s.name as subject, count(l.id) as lesson_count
FROM subjects s
LEFT JOIN lessons l ON s.id = l.subject_id
GROUP BY s.name;
