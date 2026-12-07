-- Lets authenticated administrators view registered profiles and emails in User Management.
-- Run this in the Supabase SQL Editor as a project administrator.

begin;

create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

drop policy if exists "Admins can read all profiles" on public.profiles;
create policy "Admins can read all profiles"
  on public.profiles
  for select
  to authenticated
  using (public.is_admin());

create or replace function public.admin_list_users()
returns table (id uuid, name text, email text, role text, created_at timestamptz)
language plpgsql
security definer
stable
set search_path = ''
as $$
begin
  if public.is_admin() is not true then
    raise exception 'Administrator access is required to list users.' using errcode = '42501';
  end if;

  return query
    select p.id, p.name::text, nullif(u.email, '')::text, p.role::text, p.created_at::timestamptz
    from public.profiles as p
    left join auth.users as u on u.id = p.id
    order by p.created_at desc, p.id;
end;
$$;

revoke execute on function public.admin_list_users() from public, anon;
grant execute on function public.admin_list_users() to authenticated;

commit;
