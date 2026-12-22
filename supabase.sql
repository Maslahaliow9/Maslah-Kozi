-- Maslah Kozi schema. Run in Supabase SQL Editor.
create table if not exists kozi_payments(
  id bigint generated always as identity primary key,
  phone text not null,
  mpesa_code text not null unique,
  status text not null default 'pending',
  created_at timestamptz default now(),
  expires_at timestamptz
);
alter table kozi_payments enable row level security;
create policy "submit" on kozi_payments for insert to anon with check (status='pending' and expires_at is null);
create policy "admin all" on kozi_payments for all to authenticated using (true) with check (true);
create or replace function kozi_is_premium(p text) returns boolean
language sql security definer set search_path=public as $$
  select exists(select 1 from kozi_payments where phone=p and status='approved' and expires_at>now());
$$;
revoke all on function kozi_is_premium(text) from public;
grant execute on function kozi_is_premium(text) to anon, authenticated;
-- Optional: courses table for when you want to manage data in Supabase instead of courses.json
create table if not exists kozi_courses(
  id bigint generated always as identity primary key,
  name text not null, level text not null, slots jsonb, cut_lo numeric, cut_hi numeric,
  institutions text, verified boolean default false, data_year int
);
alter table kozi_courses enable row level security;
create policy "read" on kozi_courses for select to anon using (true);
create policy "admin" on kozi_courses for all to authenticated using (true) with check (true);
