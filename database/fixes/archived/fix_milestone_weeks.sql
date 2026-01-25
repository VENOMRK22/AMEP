-- Fix for 1 Week projects: Set all milestones to Week 1
UPDATE project_milestones pm
SET week_number = 1
FROM projects p
WHERE pm.project_id = p.id
AND p.duration = '1 Week'
AND pm.week_number > 1;

-- Fix for 2 Week projects (Advanced): Set Phase 1 & 2 to Week 1
UPDATE project_milestones pm
SET week_number = 1
FROM projects p
WHERE pm.project_id = p.id
AND p.duration = '2 Weeks'
AND (pm.title ILIKE '%Phase 1%' OR pm.title ILIKE '%Phase 2%')
AND pm.week_number != 1;

-- Fix for 2 Week projects (Advanced): Set Phase 3 & 4 to Week 2
UPDATE project_milestones pm
SET week_number = 2
FROM projects p
WHERE pm.project_id = p.id
AND p.duration = '2 Weeks'
AND (pm.title ILIKE '%Phase 3%' OR pm.title ILIKE '%Phase 4%')
AND pm.week_number != 2;
