begin;

create extension if not exists pgcrypto;

-- =========================================================
-- 0) Cleanup old booking-oriented objects (if they exist)
-- =========================================================
drop policy if exists organizations_select_same_org on public.organizations;
drop policy if exists organizations_update_admin_same_org on public.organizations;
drop policy if exists profiles_select_same_org on public.profiles;
drop policy if exists profiles_update_self_same_org on public.profiles;
drop policy if exists leads_select_same_org on public.leads;
drop policy if exists leads_insert_same_org on public.leads;
drop policy if exists leads_update_same_org on public.leads;
drop policy if exists leads_delete_admin_same_org on public.leads;
drop policy if exists messages_select_same_org on public.messages;
drop policy if exists messages_insert_same_org on public.messages;
drop policy if exists messages_update_admin_same_org on public.messages;
drop policy if exists messages_delete_admin_same_org on public.messages;

drop trigger if exists on_auth_user_created_profile on auth.users;
drop trigger if exists on_auth_user_created on auth.users;
drop function if exists public.handle_new_user_profile();
drop function if exists public.current_org_id();
drop function if exists public.is_org_admin();
drop function if exists public.handle_new_user();
drop function if exists public.create_public_lead(uuid, text, text, text, text, text);
drop function if exists public.create_public_lead(uuid, text, text, text, text, text, text);
drop function if exists public.create_public_lead(uuid, text, text, text, text, text, text, text, text, text, numeric, numeric, text, integer, boolean, text, jsonb);

drop policy if exists profiles_select_own on public.profiles;
drop policy if exists profiles_update_own on public.profiles;

drop table if exists public.bookings cascade;
drop table if exists public.availability_slots cascade;
drop table if exists public.client_broker_links cascade;

-- =========================================================
-- 1) Helpers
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
  public_lead_key uuid not null default gen_random_uuid() unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.organizations add column if not exists public_lead_key uuid;
alter table public.organizations alter column public_lead_key set default gen_random_uuid();
update public.organizations set public_lead_key = gen_random_uuid() where public_lead_key is null;
alter table public.organizations alter column public_lead_key set not null;
create unique index if not exists uq_organizations_public_lead_key on public.organizations (public_lead_key);

drop trigger if exists trg_organizations_updated_at on public.organizations;
create trigger trg_organizations_updated_at
before update on public.organizations
for each row execute function public.set_updated_at();

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  org_id uuid references public.organizations (id) on delete restrict,
  full_name text,
  role text not null default 'agent' check (role in ('admin', 'agent')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- If profiles existed from old schema, ensure expected columns/constraints.
alter table public.profiles
  add column if not exists org_id uuid references public.organizations (id) on delete restrict,
  add column if not exists full_name text,
  add column if not exists role text,
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();
alter table public.profiles drop constraint if exists profiles_role_check;
update public.profiles set role = 'agent' where role is null or role not in ('admin', 'agent');
alter table public.profiles alter column role set default 'agent';
alter table public.profiles alter column role set not null;
alter table public.profiles add constraint profiles_role_check check (role in ('admin', 'agent'));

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

-- Public-safe lead creation function for web forms (no service role needed).
create or replace function public.create_public_lead(
  p_public_lead_key uuid,
  p_full_name text,
  p_email text,
  p_phone text,
  p_message text,
  p_source text default 'form',
  p_language text default null,
  p_status text default 'new',
  p_score text default 'cold',
  p_lead_type text default null,
  p_budget_min numeric default null,
  p_budget_max numeric default null,
  p_target_area text default null,
  p_timeline_days integer default null,
  p_pre_approved boolean default false,
  p_ai_summary text default null,
  p_ai_payload jsonb default '{}'::jsonb
)
returns public.leads
language plpgsql
security definer
set search_path = public
as $$
declare
  v_org_id uuid;
  v_lead public.leads;
begin
  select o.id
  into v_org_id
  from public.organizations o
  where o.public_lead_key = p_public_lead_key;

  if v_org_id is null then
    raise exception 'Invalid public lead key';
  end if;

  insert into public.leads (
    org_id,
    source,
    status,
    score,
    language,
    lead_type,
    full_name,
    email,
    phone,
    message,
    budget_min,
    budget_max,
    target_area,
    timeline_days,
    pre_approved,
    ai_summary,
    ai_payload,
    metadata
  )
  values (
    v_org_id,
    coalesce(nullif(p_source, ''), 'form'),
    case when p_status in ('new', 'contacted', 'qualified', 'won', 'lost') then p_status else 'new' end,
    case when p_score in ('hot', 'warm', 'cold') then p_score else 'cold' end,
    case when p_language in ('fr', 'en') then p_language else null end,
    case when p_lead_type in ('buyer', 'seller', 'unknown') then p_lead_type else null end,
    nullif(p_full_name, ''),
    nullif(p_email, ''),
    nullif(p_phone, ''),
    p_message,
    p_budget_min,
    p_budget_max,
    nullif(p_target_area, ''),
    p_timeline_days,
    coalesce(p_pre_approved, false),
    nullif(p_ai_summary, ''),
    coalesce(p_ai_payload, '{}'::jsonb),
    jsonb_build_object('public_form', true, 'captured_at', now())
  )
  returning * into v_lead;

  return v_lead;
end;
$$;

-- Auto-create organization + profile on signup.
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
  v_org_name := coalesce(nullif(new.raw_user_meta_data->>'org_name', ''), 'My Organization');
  v_full_name := nullif(new.raw_user_meta_data->>'full_name', '');

  insert into public.organizations(name)
  values (v_org_name)
  returning id into v_org_id;

  insert into public.profiles(id, org_id, full_name, role)
  values (new.id, v_org_id, v_full_name, 'admin')
  on conflict (id) do update
  set org_id = excluded.org_id,
      full_name = coalesce(excluded.full_name, public.profiles.full_name),
      role = excluded.role;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- Backfill: if some existing profiles have no org_id, create one org each.
do $$
declare
  r record;
  v_org_id uuid;
begin
  for r in
    select p.id
    from public.profiles p
    where p.org_id is null
  loop
    insert into public.organizations(name, public_lead_key)
    values ('My Organization', gen_random_uuid())
    returning id into v_org_id;

    update public.profiles
    set org_id = v_org_id,
        role = 'admin'
    where id = r.id;
  end loop;
end $$;

-- =========================================================
-- 4) RLS
-- =========================================================
alter table public.organizations enable row level security;
alter table public.profiles enable row level security;
alter table public.leads enable row level security;
alter table public.messages enable row level security;

drop policy if exists organizations_select_same_org on public.organizations;
create policy organizations_select_same_org
on public.organizations
for select
to authenticated
using (id = public.current_org_id());

drop policy if exists organizations_update_admin_same_org on public.organizations;
create policy organizations_update_admin_same_org
on public.organizations
for update
to authenticated
using (id = public.current_org_id() and public.is_org_admin())
with check (id = public.current_org_id() and public.is_org_admin());

drop policy if exists profiles_select_same_org on public.profiles;
create policy profiles_select_same_org
on public.profiles
for select
to authenticated
using (org_id = public.current_org_id());

drop policy if exists profiles_update_self_same_org on public.profiles;
create policy profiles_update_self_same_org
on public.profiles
for update
to authenticated
using (id = auth.uid() and org_id = public.current_org_id())
with check (id = auth.uid() and org_id = public.current_org_id() and role in ('admin', 'agent'));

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
-- 5) Grants
-- =========================================================
grant usage on schema public to authenticated;
grant select, update on public.organizations to authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.leads to authenticated;
grant select, insert, update, delete on public.messages to authenticated;
grant execute on function public.create_public_lead(uuid, text, text, text, text, text, text, text, text, text, numeric, numeric, text, integer, boolean, text, jsonb) to anon, authenticated;

revoke all on public.organizations from anon;
revoke all on public.profiles from anon;
revoke all on public.leads from anon;
revoke all on public.messages from anon;

commit;
