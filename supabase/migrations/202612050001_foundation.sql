-- HU04: foundation only. No public access, no production deployment.
create schema if not exists dogcare_internal;
revoke all on schema dogcare_internal from public, anon, authenticated;
create table dogcare_internal.schema_version (
  version integer primary key,
  installed_at timestamptz not null default now()
);
alter table dogcare_internal.schema_version enable row level security;
revoke all on dogcare_internal.schema_version from public, anon, authenticated;
insert into dogcare_internal.schema_version(version) values (1);
-- Domain tables, role provisioning and RLS policies are introduced in the corresponding HUs.
