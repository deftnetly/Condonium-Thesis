-- Apply after admin_profile_access.sql and tower_suggestions.sql (if used).
-- Replaces client access rules for the app tables and requires an accepted
-- Auth invitation to create a new user profile.
begin;

create table if not exists public.tower_catalog (
  id integer primary key,
  name text not null,
  region text not null,
  address text not null,
  floors integer not null,
  units integer,
  occupancy numeric not null,
  year integer not null
);
alter table public.tower_catalog enable row level security;

do $$
declare
  app_table text;
  policy_name text;
  column_names text;
begin
  foreach app_table in array array['profiles', 'towers', 'tower_catalog', 'tower_suggestions', 'yearly_region_stats']
  loop
    if to_regclass(format('public.%I', app_table)) is null
      and app_table in ('tower_suggestions', 'yearly_region_stats') then
      continue;
    end if;

    execute format('alter table public.%I enable row level security', app_table);
    execute format('revoke all on table public.%I from public, anon, authenticated', app_table);

    -- Table-level REVOKE does not remove existing column grants.
    column_names := (
      select string_agg(quote_ident(attname), ', ')
      from pg_attribute
      where attrelid = to_regclass(format('public.%I', app_table))
        and attnum > 0 and not attisdropped
    );
    execute format('revoke all (%s) on table public.%I from public, anon, authenticated', column_names, app_table);

    -- Replace older policies so permissive rules cannot widen the new access.
    for policy_name in
      select policyname from pg_policies where schemaname = 'public' and tablename = app_table
    loop
      execute format('drop policy %I on public.%I', policy_name, app_table);
    end loop;
  end loop;
end;
$$;

create or replace function public.handle_new_user_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    'customer'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile
  after insert or update of invited_at, email_confirmed_at on auth.users
  for each row
  when (new.invited_at is not null and new.email_confirmed_at is not null)
  execute function public.handle_new_user_profile();

revoke execute on function public.handle_new_user_profile() from public, anon, authenticated;
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;
revoke execute on function public.admin_list_users() from public, anon;
grant execute on function public.admin_list_users() to authenticated;

grant select (id, name, role, created_at), update (name) on public.profiles to authenticated;
create policy "Read own profile or read as admin"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()));
create policy "Customers can edit their own profile name"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()) and role = 'customer')
  with check (id = (select auth.uid()) and role = 'customer');

grant select, insert, update, delete on public.towers to authenticated;
create policy "Accounts with a profile can read towers"
  on public.towers for select to authenticated
  using (exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role in ('customer', 'admin')
  ));
create policy "Admins can add towers"
  on public.towers for insert to authenticated
  with check ((select public.is_admin()));
create policy "Admins can edit towers"
  on public.towers for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));
create policy "Admins can delete towers"
  on public.towers for delete to authenticated
  using ((select public.is_admin()));

grant select on public.tower_catalog to authenticated;
create policy "Admins can read the source catalog"
  on public.tower_catalog for select to authenticated
  using ((select public.is_admin()));

do $$
begin
  if to_regclass('public.tower_suggestions') is not null then
    grant select on public.tower_suggestions to authenticated;
    create policy "Read own submissions or review as admin"
      on public.tower_suggestions for select to authenticated
      using (submitted_by = (select auth.uid()) or (select public.is_admin()));

    revoke execute on function public.submit_tower_suggestion(uuid, integer, text, text, text, text, text)
      from public, anon;
    revoke execute on function public.review_tower_suggestion(uuid, text, text) from public, anon;
    grant execute on function public.submit_tower_suggestion(uuid, integer, text, text, text, text, text)
      to authenticated;
    grant execute on function public.review_tower_suggestion(uuid, text, text) to authenticated;
  end if;
end;
$$;

commit;
