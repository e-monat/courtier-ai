begin;

-- UUID generator
create extension if not exists pgcrypto;

-- =========================================================
-- 1) Helpers: updated_at
-- =========================================================
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- =========================================================
-- 2) Core tables
-- =========================================================
create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_organizations_updated_at on public.organizations;
create trigger trg_organizations_updated_at
before update on public.organizations
for each row execute function public.set_updated_at();

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  org_id uuid not null references public.organizations (id) on delete restrict,
  full_name text,
  role text not null default 'agent' check (role in ('admin', 'agent')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create index if not exists idx_profiles_org_id on public.profiles (org_id);

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations (id) on delete cascade,
  assigned_to uuid references public.profiles (id) on delete set null,

  source text not null default 'form' check (source in ('form', 'api', 'email', 'sms', 'instagram')),
  status text not null default 'new' check (status in ('new', 'contacted', 'qualified', 'won', 'lost')),
  score text not null default 'cold' check (score in ('hot', 'warm', 'cold')),
  language text check (language in ('fr', 'en')),
  lead_type text check (lead_type in ('buyer', 'seller', 'unknown')),

  full_name text,
  email text,
  phone text,
  message text not null,

  budget_min numeric(12, 2),
  budget_max numeric(12, 2),
  target_area text,
  timeline_days integer,
  pre_approved boolean default false,

  ai_summary text,
  ai_payload jsonb not null default '{}'::jsonb,
  metadata jsonb not null default '{}'::jsonb,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_leads_updated_at on public.leads;
create trigger trg_leads_updated_at
before update on public.leads
for each row execute function public.set_updated_at();

create index if not exists idx_leads_org_id_created_at on public.leads (org_id, created_at desc);
create index if not exists idx_leads_org_id_status on public.leads (org_id, status);
create index if not exists idx_leads_org_id_score on public.leads (org_id, score);

-- Optional: prevent duplicate email per org
create unique index if not exists uq_leads_org_email
on public.leads (org_id, email)
where email is not null;

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations (id) on delete cascade,
  lead_id uuid not null references public.leads (id) on delete cascade,

  direction text not null check (direction in ('inbound', 'outbound')),
  channel text not null check (channel in ('form', 'email', 'sms', 'instagram', 'system')),
  content text not null,

  metadata jsonb not null default '{}'::jsonb,
  sent_at timestamptz,

  created_at timestamptz not null default now()
);

create index if not exists idx_messages_org_id_created_at on public.messages (org_id, created_at desc);
create index if not exists idx_messages_lead_id_created_at on public.messages (lead_id, created_at desc);

-- =========================================================
-- 3) Tenant helpers
-- =========================================================
create or replace function public.current_org_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select p.org_id
  from public.profiles p
  where p.id = auth.uid();
$$;

revoke all on function public.current_org_id() from public;
grant execute on function public.current_org_id() to authenticated;

create or replace function public.is_org_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.org_id = public.current_org_id()
      and p.role = 'admin'
  );
$$;

revoke all on function public.is_org_admin() from public;
grant execute on function public.is_org_admin() to authenticated;

-- =========================================================
-- 4) Signup automation: create org + profile on new user
-- =========================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_org_id uuid;
  v_org_name text;
  v_full_name text;
begin
  -- read optional metadata if provided at signup
  v_org_name := coalesce(nullif(new.raw_user_meta_data->>'org_name', ''), 'My Organization');
  v_full_name := nullif(new.raw_user_meta_data->>'full_name', '');

  insert into public.organizations(name)
  values (v_org_name)
  returning id into v_org_id;

  insert into public.profiles(id, org_id, full_name, role)
  values (new.id, v_org_id, v_full_name, 'admin');

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- =========================================================
-- 5) RLS
-- =========================================================
alter table public.organizations enable row level security;
alter table public.profiles enable row level security;
alter table public.leads enable row level security;
alter table public.messages enable row level security;

-- ---------------- organizations ----------------
drop policy if exists organizations_select_same_org on public.organizations;
create policy organizations_select_same_org
on public.organizations
for select
to authenticated
using (id = public.current_org_id());

-- Allow admins to update their org name
drop policy if exists organizations_update_admin_same_org on public.organizations;
create policy organizations_update_admin_same_org
on public.organizations
for update
to authenticated
using (id = public.current_org_id() and public.is_org_admin())
with check (id = public.current_org_id() and public.is_org_admin());

-- (No insert/delete via client; handled by trigger / admin tooling)

-- ---------------- profiles ----------------
drop policy if exists profiles_select_same_org on public.profiles;
create policy profiles_select_same_org
on public.profiles
for select
to authenticated
using (org_id = public.current_org_id());

-- user can update self (name, etc). If you want admin to edit others, add another policy.
drop policy if exists profiles_update_self on public.profiles;
create policy profiles_update_self
on public.profiles
for update
to authenticated
using (id = auth.uid())
with check (id = auth.uid());

-- ---------------- leads ----------------
drop policy if exists leads_select_same_org on public.leads;
create policy leads_select_same_org
on public.leads
for select
to authenticated
using (org_id = public.current_org_id());

drop policy if exists leads_insert_same_org on public.leads;
create policy leads_insert_same_org
on public.leads
for insert
to authenticated
with check (org_id = public.current_org_id());

drop policy if exists leads_update_same_org on public.leads;
create policy leads_update_same_org
on public.leads
for update
to authenticated
using (org_id = public.current_org_id())
with check (org_id = public.current_org_id());

drop policy if exists leads_delete_admin_same_org on public.leads;
create policy leads_delete_admin_same_org
on public.leads
for delete
to authenticated
using (org_id = public.current_org_id() and public.is_org_admin());

-- ---------------- messages ----------------
drop policy if exists messages_select_same_org on public.messages;
create policy messages_select_same_org
on public.messages
for select
to authenticated
using (org_id = public.current_org_id());

drop policy if exists messages_insert_same_org on public.messages;
create policy messages_insert_same_org
on public.messages
for insert
to authenticated
with check (
  org_id = public.current_org_id()
  and exists (
    select 1
    from public.leads l
    where l.id = lead_id
      and l.org_id = public.current_org_id()
  )
);

-- Only admins can update/delete messages (audit trail)
drop policy if exists messages_update_admin_same_org on public.messages;
create policy messages_update_admin_same_org
on public.messages
for update
to authenticated
using (org_id = public.current_org_id() and public.is_org_admin())
with check (org_id = public.current_org_id() and public.is_org_admin());

drop policy if exists messages_delete_admin_same_org on public.messages;
create policy messages_delete_admin_same_org
on public.messages
for delete
to authenticated
using (org_id = public.current_org_id() and public.is_org_admin());

-- =========================================================
-- 6) Grants
-- =========================================================
grant usage on schema public to authenticated;

grant select on public.organizations to authenticated;
grant select, update on public.organizations to authenticated;

grant select, update on public.profiles to authenticated;
grant select, insert, update on public.leads to authenticated;
grant select, insert, update on public.messages to authenticated;

revoke all on public.organizations from anon;
revoke all on public.profiles from anon;
revoke all on public.leads from anon;
revoke all on public.messages from anon;

commit;
