-- Counsellum — initial schema + multi-tenant Row-Level Security.
-- Auth: Clerk (third-party). Supabase receives the Clerk session token, so
-- `auth.jwt() ->> 'sub'` is the Clerk user id inside policies.
--
-- Tenancy model: every domain row belongs to a firm. A user sees a row only if
-- they are a member of that firm (firm_members). RLS enforces this on every
-- table, so isolation does not depend on application code remembering to filter.
--
-- Run in the Supabase SQL editor (or `supabase db push`). Safe to re-run.

create extension if not exists pgcrypto;

-- ── Tenancy ─────────────────────────────────────────────────────────────────
create table if not exists public.firms (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  created_at  timestamptz not null default now()
);

create table if not exists public.firm_members (
  id             uuid primary key default gen_random_uuid(),
  firm_id        uuid not null references public.firms(id) on delete cascade,
  clerk_user_id  text not null,
  role           text not null default 'member' check (role in ('admin','member')),
  email          text,
  name           text,
  created_at     timestamptz not null default now(),
  unique (firm_id, clerk_user_id)
);
create index if not exists firm_members_user_idx on public.firm_members (clerk_user_id);

-- ── Core domain ───────────────────────────────────────────────────────────────
create table if not exists public.clients (
  id          uuid primary key default gen_random_uuid(),
  firm_id     uuid not null references public.firms(id) on delete cascade,
  name        text not null,
  type        text not null default 'Individual' check (type in ('Individual','Company')),
  email       text,
  phone       text,
  reference   text,
  since       date not null default current_date,
  created_at  timestamptz not null default now()
);
create index if not exists clients_firm_idx on public.clients (firm_id);

create table if not exists public.matters (
  id           uuid primary key default gen_random_uuid(),
  firm_id      uuid not null references public.firms(id) on delete cascade,
  client_id    uuid references public.clients(id) on delete set null,
  ref          text not null,
  name         text not null,
  area         text not null check (area in ('Employment','Family','Conveyancing','Dispute Resolution')),
  status       text not null default 'Active' check (status in ('Active','Awaiting Response','On Hold','Closed')),
  party        text,
  opened_date  date not null default current_date,
  summary      text,
  flagship     boolean not null default false,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index if not exists matters_firm_idx on public.matters (firm_id);
create index if not exists matters_client_idx on public.matters (client_id);

create table if not exists public.deadlines (
  id           uuid primary key default gen_random_uuid(),
  firm_id      uuid not null references public.firms(id) on delete cascade,
  matter_id    uuid not null references public.matters(id) on delete cascade,
  title        text not null,
  due_date     date not null,
  cpr_rule     text,
  derived_from text,
  verified     boolean not null default false,
  urgent       boolean not null default false,
  created_at   timestamptz not null default now()
);
create index if not exists deadlines_firm_idx on public.deadlines (firm_id);
create index if not exists deadlines_matter_idx on public.deadlines (matter_id);

create table if not exists public.documents (
  id            uuid primary key default gen_random_uuid(),
  firm_id       uuid not null references public.firms(id) on delete cascade,
  matter_id     uuid references public.matters(id) on delete cascade,
  name          text not null,
  type          text not null default 'Letter' check (type in ('Letter','Pleading','Note','Contract','Evidence','Order')),
  folder        text not null default 'Correspondence',
  storage_path  text,
  size_kb       integer not null default 0,
  ai_filed      boolean not null default false,
  updated_date  date not null default current_date,
  created_at    timestamptz not null default now()
);
create index if not exists documents_firm_idx on public.documents (firm_id);
create index if not exists documents_matter_idx on public.documents (matter_id);

create table if not exists public.notes (
  id          uuid primary key default gen_random_uuid(),
  firm_id     uuid not null references public.firms(id) on delete cascade,
  matter_id   uuid not null references public.matters(id) on delete cascade,
  author      text not null,
  title       text not null,
  body        text not null default '',
  pinned      boolean not null default false,
  created_at  timestamptz not null default now()
);
create index if not exists notes_firm_idx on public.notes (firm_id);
create index if not exists notes_matter_idx on public.notes (matter_id);

create table if not exists public.activity_log (
  id          uuid primary key default gen_random_uuid(),
  firm_id     uuid not null references public.firms(id) on delete cascade,
  matter_id   uuid references public.matters(id) on delete cascade,
  actor       text not null,
  action      text not null,
  created_at  timestamptz not null default now()
);
create index if not exists activity_firm_idx on public.activity_log (firm_id);
create index if not exists activity_matter_idx on public.activity_log (matter_id);

create table if not exists public.ai_sessions (
  id             uuid primary key default gen_random_uuid(),
  firm_id        uuid not null references public.firms(id) on delete cascade,
  matter_id      uuid references public.matters(id) on delete set null,
  clerk_user_id  text,
  template       text,
  tone           text,
  prompt         text,
  response       jsonb,
  tokens_used    integer,
  created_at     timestamptz not null default now()
);
create index if not exists ai_sessions_firm_idx on public.ai_sessions (firm_id);

-- ── updated_at trigger (matters) ──────────────────────────────────────────────
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end; $$;

drop trigger if exists matters_set_updated_at on public.matters;
create trigger matters_set_updated_at
  before update on public.matters
  for each row execute function public.set_updated_at();

-- ── Tenancy helpers ───────────────────────────────────────────────────────────
-- Firm ids the current Clerk user belongs to. SECURITY DEFINER so it can read
-- firm_members regardless of that table's own RLS (and avoids policy recursion).
create or replace function public.current_firm_ids()
returns setof uuid
language sql stable security definer set search_path = public as $$
  select firm_id from public.firm_members
  where clerk_user_id = (auth.jwt() ->> 'sub');
$$;

-- Bootstrap a brand-new user: if they belong to no firm, create one and add them
-- as admin. The app calls this once on first authenticated load.
create or replace function public.ensure_personal_firm(p_name text)
returns uuid
language plpgsql security definer set search_path = public as $$
declare
  v_uid  text := auth.jwt() ->> 'sub';
  v_firm uuid;
begin
  if v_uid is null then
    raise exception 'not authenticated';
  end if;
  select firm_id into v_firm
    from public.firm_members where clerk_user_id = v_uid limit 1;
  if v_firm is not null then
    return v_firm;
  end if;
  insert into public.firms (name)
    values (coalesce(nullif(p_name, ''), 'My firm'))
    returning id into v_firm;
  insert into public.firm_members (firm_id, clerk_user_id, role)
    values (v_firm, v_uid, 'admin');
  return v_firm;
end; $$;

-- ── Row-Level Security ──────────────────────────────────────────────────────
alter table public.firms        enable row level security;
alter table public.firm_members enable row level security;
alter table public.clients      enable row level security;
alter table public.matters      enable row level security;
alter table public.deadlines    enable row level security;
alter table public.documents    enable row level security;
alter table public.notes        enable row level security;
alter table public.activity_log enable row level security;
alter table public.ai_sessions  enable row level security;

drop policy if exists firms_select on public.firms;
create policy firms_select on public.firms
  for select using (id in (select public.current_firm_ids()));

drop policy if exists firm_members_select on public.firm_members;
create policy firm_members_select on public.firm_members
  for select using (
    clerk_user_id = (auth.jwt() ->> 'sub')
    or firm_id in (select public.current_firm_ids())
  );

-- One read/write policy per tenant table: the row must belong to one of the
-- caller's firms, and inserts/updates must keep it that way.
drop policy if exists clients_rw on public.clients;
create policy clients_rw on public.clients for all
  using (firm_id in (select public.current_firm_ids()))
  with check (firm_id in (select public.current_firm_ids()));

drop policy if exists matters_rw on public.matters;
create policy matters_rw on public.matters for all
  using (firm_id in (select public.current_firm_ids()))
  with check (firm_id in (select public.current_firm_ids()));

drop policy if exists deadlines_rw on public.deadlines;
create policy deadlines_rw on public.deadlines for all
  using (firm_id in (select public.current_firm_ids()))
  with check (firm_id in (select public.current_firm_ids()));

drop policy if exists documents_rw on public.documents;
create policy documents_rw on public.documents for all
  using (firm_id in (select public.current_firm_ids()))
  with check (firm_id in (select public.current_firm_ids()));

drop policy if exists notes_rw on public.notes;
create policy notes_rw on public.notes for all
  using (firm_id in (select public.current_firm_ids()))
  with check (firm_id in (select public.current_firm_ids()));

drop policy if exists activity_rw on public.activity_log;
create policy activity_rw on public.activity_log for all
  using (firm_id in (select public.current_firm_ids()))
  with check (firm_id in (select public.current_firm_ids()));

drop policy if exists ai_sessions_rw on public.ai_sessions;
create policy ai_sessions_rw on public.ai_sessions for all
  using (firm_id in (select public.current_firm_ids()))
  with check (firm_id in (select public.current_firm_ids()));
