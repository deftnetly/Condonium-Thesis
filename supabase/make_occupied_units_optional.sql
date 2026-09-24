-- Allows a tower to be saved when its current occupied-unit count is unknown.
alter table public.towers
alter column occupied_units drop not null;
