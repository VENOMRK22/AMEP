-- 1. Remove duplicates, keeping the oldest one
delete from team_tasks a using team_tasks b
where a.cnt > b.cnt
  and a.team_id = b.team_id
  and a.milestone_id = b.milestone_id
  and a.milestone_id is not null -- Only for milestone tasks
  and a.created_at > b.created_at; -- Keep oldest

-- (Wait, the above syntax might be postgres specific and slightly wrong for self-join deletes)
-- Correct Postgres Deduplication:
DELETE FROM team_tasks
WHERE id IN (
    SELECT id
    FROM (
        SELECT id,
               ROW_NUMBER() OVER (
                   PARTITION BY team_id, milestone_id
                   ORDER BY created_at ASC
               ) as rnum
        FROM team_tasks
        WHERE milestone_id IS NOT NULL
    ) t
    WHERE t.rnum > 1
);

-- 2. Add Unique Index to prevent future duplicates
CREATE UNIQUE INDEX IF NOT EXISTS idx_unique_team_milestone 
ON team_tasks(team_id, milestone_id) 
WHERE milestone_id IS NOT NULL;
