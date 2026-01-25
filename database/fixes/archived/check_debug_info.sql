-- check_debug_info.sql
-- Check RLS policies on profiles
select * from pg_policies where table_name = 'profiles';

-- Check all triggers on auth.users
select 
    event_object_schema as table_schema,
    event_object_table as table_name,
    trigger_schema,
    trigger_name,
    string_agg(event_manipulation, ',') as event,
    action_timing as activation,
    action_condition as condition,
    action_statement as definition
from information_schema.triggers
where event_object_table = 'users'
group by 1,2,3,4,6,7,8;

-- Check constraints on profiles again just to be sure
SELECT conname, pg_get_constraintdef(c.oid)
FROM pg_constraint c
JOIN pg_namespace n ON n.oid = c.connamespace
WHERE n.nspname = 'public' AND conrelid = 'public.profiles'::regclass;
