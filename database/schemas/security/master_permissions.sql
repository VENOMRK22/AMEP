-- FORCE FIX MILESTONE PERMISSIONS
-- This script will reset and fix policies for projects and milestones.

-- 1. Enable RLS (just in case)
alter table projects enable row level security;
alter table project_milestones enable row level security;

-- 2. DROP ALL EXISTING POLICIES (to clear conflicts)
drop policy if exists "Projects visible to everyone" on projects;
drop policy if exists "Projects editable by creator" on projects;
drop policy if exists "Projects visible to users" on projects; -- Added this

drop policy if exists "Milestones visible to project viewers" on project_milestones;
drop policy if exists "Milestones editable by project creator" on project_milestones;
drop policy if exists "Enable read access for all users" on project_milestones;
drop policy if exists "Enable insert for authenticated users" on project_milestones;
drop policy if exists "Milestones visible to users" on project_milestones; -- Added this
drop policy if exists "Milestones modifiable by project creator" on project_milestones; -- Added this
drop policy if exists "Milestones deletable by project creator" on project_milestones; -- Added this

-- 3. CREATE NEW POLICIES

-- PROJECTS:
-- Allow reading projects if you created them OR if they are assigned to your class
create policy "Projects visible to users"
  on projects for select
  using (
    created_by = auth.uid() 
    or standard = 'All Standards' -- Universal Projects
    or exists (
       select 1 from class_members cm 
       where cm.class_id = projects.class_id 
       and cm.user_id = auth.uid()
    )
  );

-- Allow creating/editing your own projects
create policy "Projects editable by creator"
  on projects for all
  using ( created_by = auth.uid() );


-- MILESTONES:
-- Allow viewing milestones if you can view the parent project
create policy "Milestones visible to users"
  on project_milestones for select
  using (
    exists (
       select 1 from projects p
       where p.id = project_milestones.project_id
       and (
         p.created_by = auth.uid() 
         or exists (
            select 1 from class_members cm 
            where cm.class_id = p.class_id 
            and cm.user_id = auth.uid()
         )
       )
    )
  );

-- Allow inserting/editing milestones if you own the project
-- Using 'WITH CHECK' correctly for inserts
create policy "Milestones editable by project creator"
  on project_milestones for insert
  with check (
    exists (
       select 1 from projects p
       where p.id = project_milestones.project_id
       and p.created_by = auth.uid()
    )
  );

-- Also allow update/delete for creator
create policy "Milestones modifiable by project creator"
  on project_milestones for update
  using (
    exists (
       select 1 from projects p
       where p.id = project_milestones.project_id
       and p.created_by = auth.uid()
    )
  );

create policy "Milestones deletable by project creator"
  on project_milestones for delete
  using (
    exists (
       select 1 from projects p
       where p.id = project_milestones.project_id
       and p.created_by = auth.uid()
    )
  );
