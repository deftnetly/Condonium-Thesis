-- Apply after admin_profile_access.sql using the Supabase SQL Editor.
begin;

create table if not exists public.tower_suggestions (
  id uuid primary key default gen_random_uuid(),
  tower_id uuid references public.towers (id) on delete set null,
  submitted_by uuid references public.profiles (id) on delete set null,
  tower_name text not null,
  data_year integer not null,
  field text not null check (field in ('address', 'floors', 'units', 'occupied_units')),
  original_value text,
  proposed_value text not null,
  reason text not null check (char_length(reason) between 1 and 1000),
  source_url text check (char_length(source_url) <= 500 and source_url ~ '^https?://[^[:space:]]+$'),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  review_note text check (char_length(review_note) <= 1000),
  reviewed_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);

create unique index if not exists tower_suggestions_one_pending_per_field
  on public.tower_suggestions (submitted_by, tower_id, field)
  where status = 'pending';

alter table public.tower_suggestions enable row level security;
revoke all on public.tower_suggestions from public, anon, authenticated;
grant select on public.tower_suggestions to authenticated;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'tower_suggestions'
      and policyname = 'Read own submissions or review as admin'
  ) then
    create policy "Read own submissions or review as admin"
      on public.tower_suggestions for select to authenticated
      using (submitted_by = (select auth.uid()) or (select public.is_admin()));
  end if;
end;
$$;

create or replace function public.validate_tower_suggestion(
  p_tower public.towers, p_field text, p_value text
)
returns text
language plpgsql
set search_path = ''
as $$
declare
  proposed text := btrim(p_value);
  amount integer;
begin
  if proposed is null or proposed = '' then
    raise exception 'Enter a proposed value.' using errcode = '22023';
  end if;

  if p_field = 'address' then
    if char_length(proposed) > 300 then
      raise exception 'Enter an address of 300 characters or fewer.' using errcode = '22023';
    end if;
    return proposed;
  end if;

  if p_field is null or p_field not in ('floors', 'units', 'occupied_units') then
    raise exception 'Choose a tower field that can be corrected.' using errcode = '22023';
  end if;

  if proposed !~ '^[0-9]{1,10}$' then
    raise exception 'Enter a valid whole number.' using errcode = '22023';
  end if;
  if proposed::numeric > 2147483647 then
    raise exception 'Enter a smaller whole number.' using errcode = '22023';
  end if;
  amount := proposed::integer;

  if p_field in ('floors', 'units') and amount = 0 then
    raise exception 'Floors and total units must be at least 1.' using errcode = '22023';
  elsif p_field = 'units' and amount < p_tower.occupied_units then
    raise exception 'Total units cannot be lower than the current occupied-unit count.' using errcode = '22023';
  elsif p_field = 'occupied_units' and amount > p_tower.units then
    raise exception 'Occupied units cannot exceed total units.' using errcode = '22023';
  end if;

  return amount::text;
end;
$$;

revoke execute on function public.validate_tower_suggestion(public.towers, text, text)
  from public, anon, authenticated;

create or replace function public.submit_tower_suggestion(
  p_tower_id uuid, p_data_year integer, p_field text, p_original_value text,
  p_proposed_value text, p_reason text, p_source_url text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller_id uuid := auth.uid();
  tower public.towers%rowtype;
  original text;
  proposed text;
  suggestion_id uuid;
begin
  if not exists (select 1 from public.profiles where id = caller_id and role = 'customer') then
    raise exception 'A customer account is required to submit a suggestion.' using errcode = '42501';
  end if;

  select * into tower from public.towers where id = p_tower_id for share;
  if not found then
    raise exception 'This tower record has been removed.' using errcode = 'P0002';
  end if;

  proposed := public.validate_tower_suggestion(tower, p_field, p_proposed_value);
  original := to_jsonb(tower) ->> p_field;
  if tower.year_built is distinct from p_data_year or original is distinct from p_original_value then
    raise exception 'This tower record changed. Refresh the directory and check the current value.' using errcode = '22023';
  end if;
  if original is not distinct from proposed then
    raise exception 'Enter a correction that differs from the current value.' using errcode = '22023';
  end if;
  if nullif(btrim(p_reason), '') is null then
    raise exception 'Explain why the record should change.' using errcode = '22023';
  end if;

  insert into public.tower_suggestions (
    tower_id, submitted_by, tower_name, data_year, field, original_value, proposed_value, reason, source_url
  ) values (
    tower.id, caller_id, tower.name, tower.year_built, p_field, original, proposed,
    btrim(p_reason), nullif(btrim(p_source_url), '')
  ) returning id into suggestion_id;

  return suggestion_id;
end;
$$;

create or replace function public.review_tower_suggestion(
  p_suggestion_id uuid, p_decision text, p_note text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  suggestion public.tower_suggestions%rowtype;
  tower public.towers%rowtype;
  proposed text;
begin
  if public.is_admin() is not true then
    raise exception 'Administrator access is required to review suggestions.' using errcode = '42501';
  end if;
  if p_decision is null or p_decision not in ('approved', 'rejected') then
    raise exception 'Choose approve or reject.' using errcode = '22023';
  end if;

  -- Lock the tower before the suggestion to match the foreign-key update on tower deletion.
  if p_decision = 'approved' then
    select t.* into tower
      from public.towers t join public.tower_suggestions s on s.tower_id = t.id
      where s.id = p_suggestion_id for update of t;
  end if;

  select * into suggestion from public.tower_suggestions where id = p_suggestion_id for update;
  if not found or suggestion.status <> 'pending' then
    raise exception 'This suggestion is no longer pending. Refresh the review queue.' using errcode = '22023';
  end if;

  if p_decision = 'approved' then
    if tower.id is null or tower.id is distinct from suggestion.tower_id then
      raise exception 'The tower record was removed. Reject the suggestion to close it.' using errcode = '22023';
    end if;
    if tower.year_built is distinct from suggestion.data_year
      or (to_jsonb(tower) ->> suggestion.field) is distinct from suggestion.original_value then
      raise exception 'The tower changed after submission. Reject the suggestion and ask for an updated one.' using errcode = '22023';
    end if;
    proposed := public.validate_tower_suggestion(tower, suggestion.field, suggestion.proposed_value);

    update public.towers set
      address = case when suggestion.field = 'address' then proposed else address end,
      floors = case when suggestion.field = 'floors' then proposed::integer else floors end,
      units = case when suggestion.field = 'units' then proposed::integer else units end,
      occupied_units = case when suggestion.field = 'occupied_units' then proposed::integer else occupied_units end
    where id = tower.id;
  end if;

  update public.tower_suggestions set
    status = p_decision, review_note = nullif(btrim(p_note), ''),
    reviewed_by = auth.uid(), reviewed_at = now()
  where id = suggestion.id;
end;
$$;

revoke execute on function public.submit_tower_suggestion(uuid, integer, text, text, text, text, text) from public, anon;
revoke execute on function public.review_tower_suggestion(uuid, text, text) from public, anon;
grant execute on function public.submit_tower_suggestion(uuid, integer, text, text, text, text, text) to authenticated;
grant execute on function public.review_tower_suggestion(uuid, text, text) to authenticated;

commit;
