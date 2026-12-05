-- HU05: roles and profile data are enforced by PostgreSQL.
create table public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null check (char_length(trim(full_name)) between 2 and 120),
  phone text not null check (phone ~ '^[0-9]{10,15}$'),
  confirmed_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
revoke all on public.profiles from public, anon, authenticated;
grant select on public.profiles to authenticated;
grant insert (user_id, full_name, phone), update (full_name, phone) on public.profiles to authenticated;
create policy profile_read on public.profiles for select to authenticated using ((select auth.uid()) = user_id);
create policy profile_insert on public.profiles for insert to authenticated with check ((select auth.uid()) = user_id);
create policy profile_update on public.profiles for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create table public.admin_memberships (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.admin_memberships enable row level security;
revoke all on public.admin_memberships from public, anon, authenticated;
grant select on public.admin_memberships to authenticated;
create policy admin_self_read on public.admin_memberships for select to authenticated using ((select auth.uid()) = user_id);
-- Administrative provisioning is performed by authorized database operator only.
-- Future admin tables must independently enforce membership in RLS.
