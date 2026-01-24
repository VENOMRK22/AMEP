-- Clear all attendance data
TRUNCATE TABLE attendance_records CASCADE;
TRUNCATE TABLE session_attendance_logs CASCADE;

-- Optional: If you want to clear live sessions too (which are the source of attendance), uncomment below:
-- TRUNCATE TABLE live_sessions CASCADE;
