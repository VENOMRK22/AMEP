-- CONSOLIDATED FIX SCRIPT FOR PARENT PORTAL
-- Run this entire script to fix all database issues related to parent signup.

BEGIN;

-- 1. FIX ROLE CONSTRAINT
-- Allow 'parent' role in the profiles table
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check 
  check (role in ('student', 'teacher', 'admin', 'parent'));

-- 2. ENSURE PARENT CODE COLUMN EXISTS
-- Add parent_code column if it doesn't exist
do $$
begin
    if not exists (select 1 from information_schema.columns where table_name = 'profiles' and column_name = 'parent_code') then
        alter table public.profiles add column parent_code text unique;
    end if;
end $$;

-- 3. CREATE/UPDATE VERIFICATION RPC
-- Function to validat parent code (for pre-check in UI)
create or replace function verify_parent_code(p_code text)
returns table (student_id uuid, student_name text)
language plpgsql
security definer
as $$
begin
  return query
  select id, full_name
  from profiles
  where parent_code = p_code
  limit 1;
end;
$$;

grant execute on function verify_parent_code(text) to anon, authenticated, service_role;

-- 4. UPDATE USER CREATION TRIGGER
-- Updated trigger to handle parent linking automatically
create or replace function public.handle_new_user()
returns trigger as $$
declare
  v_student_id uuid;
begin
  -- Insert the basic profile
  insert into public.profiles (id, full_name, role)
  values (new.id, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'role');

  -- If role is parent and connection_code is present, try to link
  if (new.raw_user_meta_data->>'role' = 'parent') and (new.raw_user_meta_data->>'connection_code' is not null) then
      
      -- Find the student by code
      select id into v_student_id
      from profiles
      where parent_code = (new.raw_user_meta_data->>'connection_code');
      
      -- If student found, insert link
      if v_student_id is not null then
          insert into parent_student_links (parent_id, student_id)
          values (new.id, v_student_id);
      end if;
  end if;

  return new;
end;
$$ language plpgsql security definer;

COMMIT;
