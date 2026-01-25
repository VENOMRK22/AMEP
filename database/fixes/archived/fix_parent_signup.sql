-- 1. Create RPC to validat parent code (for pre-check in UI)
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

-- Grant access to anon so it can be called during signup
grant execute on function verify_parent_code(text) to anon, authenticated, service_role;

-- 2. Update the handle_new_user trigger to handle parent linking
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
