-- The profiles table has a constraint that restricts roles to specific values.
-- We need to add 'parent' to this list to allow parent signups to succeed.

-- 1. Drop the existing constraint
alter table public.profiles drop constraint if exists profiles_role_check;

-- 2. Add the new constraint with 'parent' included
alter table public.profiles add constraint profiles_role_check 
  check (role in ('student', 'teacher', 'admin', 'parent'));
