-- Seed Default Tasks from Milestones
-- This script finds teams with NO tasks and populates them based on the project milestones

DO $$
DECLARE
    v_team RECORD;
    v_milestone RECORD;
BEGIN
    -- Iterate through teams that have no tasks
    FOR v_team IN 
        SELECT pt.id, pt.project_id 
        FROM project_teams pt
        WHERE NOT EXISTS (
            SELECT 1 FROM team_tasks tt WHERE tt.team_id = pt.id
        )
    LOOP
        -- For each team, get the milestones of their project
        FOR v_milestone IN 
            SELECT id, title, description 
            FROM project_milestones 
            WHERE project_id = v_team.project_id
        LOOP
            -- Insert a task for this milestone
            INSERT INTO team_tasks (team_id, milestone_id, title, description, status, priority, created_at)
            VALUES (
                v_team.id, 
                v_milestone.id, 
                v_milestone.title, 
                v_milestone.description,
                'todo', 
                'medium',
                now()
            );
        END LOOP;
        
        RAISE NOTICE 'Seeded tasks for team %', v_team.id;
    END LOOP;
END $$;
