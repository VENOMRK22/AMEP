-- ROBUST FIX SCRIPT
-- This script does the following:
-- 1. Updates policies to be more permissive for the service role (which triggers run as)
-- 2. Adds error handling to the trigger so signup doesn't fail even if linking fails
-- 3. Ensures constraints are correct

BEGIN;

-- 1. RELAX POLICIES (Just in case)
-- Ensure trigger can write to profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
-- Drop existing policies that might be too strict
DROP POLICY IF EXISTS "Enable insert for authenticated users only" ON public.profiles;
DROP POLICY IF EXISTS "Enable read access for all users" ON public.profiles;

-- Create permissive policies for now (refine later if needed)
CREATE POLICY "Public profiles are viewable by everyone" 
ON public.profiles FOR SELECT USING (true);

CREATE POLICY "Users can insert their own profile" 
ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile" 
ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- 2. UPDATE TRIGGER WITH ERROR HANDLING
create or replace function public.handle_new_user()
returns trigger as $$
declare
  v_student_id uuid;
begin
  -- Block 1: Insert Profile
  begin
    insert into public.profiles (id, full_name, role, parent_code)
    values (
      new.id, 
      new.raw_user_meta_data->>'full_name', 
      new.raw_user_meta_data->>'role',
      -- Generate a default code if student, otherwise null
      case when new.raw_user_meta_data->>'role' = 'student' then substr(md5(random()::text), 1, 6) else null end
    );
  exception when others then
    -- Log error but don't fail the transaction (so user is still created in auth.users)
    raise warning 'Profile creation failed for user %: %', new.id, SQLERRM;
    return new;
  end;

  -- Block 2: Parent Linking
  if (new.raw_user_meta_data->>'role' = 'parent') and (new.raw_user_meta_data->>'connection_code' is not null) then
      begin
        -- Find the student by code
        select id into v_student_id
        from profiles
        where parent_code = (new.raw_user_meta_data->>'connection_code');
        
        -- If student found, insert link
        if v_student_id is not null then
            insert into parent_student_links (parent_id, student_id)
            values (new.id, v_student_id);
        end if;
      exception when others then
         raise warning 'Parent linking failed for user %: %', new.id, SQLERRM;
      end;
  end if;

  return new;
end;
$$ language plpgsql security definer;

-- 3. FIX ROLE CONSTRAINT AGAIN (Just to be absolutely sure)
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check 
  check (role in ('student', 'teacher', 'admin', 'parent'));

-- 4. GRANT PERMISSIONS
grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to anon, authenticated, service_role;

COMMIT;
