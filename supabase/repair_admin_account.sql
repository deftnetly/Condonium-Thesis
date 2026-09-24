insert into public.profiles (id, name, role)
values (
  '957e19d7-2fb8-4148-866d-2c8e4d80a98b',
  'Admin User',
  'admin'
)
on conflict (id) do update
set
  name = excluded.name,
  role = excluded.role;
