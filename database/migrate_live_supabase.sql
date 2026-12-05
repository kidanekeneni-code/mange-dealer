-- ============================================================================
-- Mengistu Personal Dealer Platform — Idempotent Live Supabase Sync Migration
-- ============================================================================
-- Safe to run on an EXISTING live Supabase project that already has Phase 1
-- tables (app_users, listings, property_details, vehicle_details, listing_media,
-- client_requests, contact_settings, etc.).
--
-- Does NOT drop any tables or delete any existing users or listings.
-- Adds any missing Phase 3 tables and columns, enables RLS, and reloads the
-- PostgREST schema cache so /api/saved, /api/requests, /api/meetings,
-- /api/notifications, /api/settings/contact, and /api/admin/notes work live.
-- ============================================================================

create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ============================================================================
-- 1. saved_listings
-- ============================================================================
create table if not exists public.saved_listings (
  id uuid default gen_random_uuid(),
  user_id uuid not null references public.app_users(id) on delete cascade,
  listing_id uuid not null references public.listings(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, listing_id)
);

alter table public.saved_listings
  add column if not exists id uuid default gen_random_uuid(),
  add column if not exists user_id uuid references public.app_users(id) on delete cascade,
  add column if not exists listing_id uuid references public.listings(id) on delete cascade,
  add column if not exists created_at timestamptz not null default now();

create index if not exists idx_saved_listings_user_id
  on public.saved_listings (user_id, created_at desc);

-- ============================================================================
-- 2. client_requests (create if missing + add Phase 3 columns if pre-existing)
-- ============================================================================
create table if not exists public.client_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.app_users(id) on delete set null,
  listing_id uuid references public.listings(id) on delete set null,
  client_name text not null,
  phone text not null,
  email text,
  preferred_contact_method text not null default 'phone'
    check (preferred_contact_method in ('phone', 'whatsapp', 'email', 'telegram')),
  request_type text not null
    check (request_type in ('viewing', 'purchase', 'rent', 'enquiry')),
  category text,
  location text,
  budget text,
  preferred_date date,
  preferred_time text,
  deadline date,
  message text not null,
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'declined', 'completed')),
  admin_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.client_requests
  add column if not exists user_id uuid references public.app_users(id) on delete set null,
  add column if not exists listing_id uuid references public.listings(id) on delete set null,
  add column if not exists client_name text,
  add column if not exists phone text,
  add column if not exists email text,
  add column if not exists preferred_contact_method text not null default 'phone',
  add column if not exists request_type text not null default 'viewing',
  add column if not exists category text,
  add column if not exists location text,
  add column if not exists budget text,
  add column if not exists preferred_date date,
  add column if not exists preferred_time text,
  add column if not exists deadline date,
  add column if not exists message text,
  add column if not exists status text not null default 'pending',
  add column if not exists admin_notes text,
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();

do $$
declare
  r record;
begin
  if exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'client_requests'
      and column_name = 'client_email'
  ) then
    alter table public.client_requests alter column client_email drop not null;
  end if;

  for r in
    select conname
    from pg_constraint
    where conrelid = 'public.client_requests'::regclass
      and contype = 'c'
      and pg_get_constraintdef(oid) ~* '\mstatus\M'
  loop
    execute format('alter table public.client_requests drop constraint if exists %I', r.conname);
  end loop;
end $$;

update public.client_requests
set status = lower(trim(status))
where status is not null
  and status <> lower(trim(status));

create index if not exists idx_client_requests_status_created_at
  on public.client_requests (status, created_at desc);
create index if not exists idx_client_requests_user_id
  on public.client_requests (user_id);
create index if not exists idx_client_requests_listing_id
  on public.client_requests (listing_id);

drop trigger if exists trg_client_requests_updated_at on public.client_requests;
create trigger trg_client_requests_updated_at
  before update on public.client_requests
  for each row execute function public.set_updated_at();

alter table public.client_requests add constraint client_requests_status_check
  check (status in ('pending', 'approved', 'declined', 'completed', 'new', 'contacted', 'in_progress'));

-- ============================================================================
-- 3. meetings (create if missing + add Phase 3 columns if pre-existing)
-- ============================================================================
create table if not exists public.meetings (
  id uuid primary key default gen_random_uuid(),
  request_id uuid references public.client_requests(id) on delete set null,
  user_id uuid references public.app_users(id) on delete set null,
  listing_id uuid references public.listings(id) on delete set null,
  client_name text not null,
  phone text not null,
  meeting_type text not null,
  mode text not null default 'in_person'
    check (mode in ('in_person', 'phone', 'video')),
  scheduled_date date not null,
  scheduled_time time not null,
  location text not null,
  map_link text,
  deal_deadline date,
  note text,
  status text not null default 'scheduled'
    check (status in ('scheduled', 'completed', 'cancelled')),
  created_by uuid references public.app_users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.meetings
  add column if not exists request_id uuid references public.client_requests(id) on delete set null,
  add column if not exists user_id uuid references public.app_users(id) on delete set null,
  add column if not exists listing_id uuid references public.listings(id) on delete set null,
  add column if not exists client_name text,
  add column if not exists phone text,
  add column if not exists meeting_type text,
  add column if not exists mode text not null default 'in_person',
  add column if not exists scheduled_date date,
  add column if not exists scheduled_time time,
  add column if not exists location text,
  add column if not exists map_link text,
  add column if not exists deal_deadline date,
  add column if not exists note text,
  add column if not exists status text not null default 'scheduled',
  add column if not exists created_by uuid references public.app_users(id) on delete set null,
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();

create index if not exists idx_meetings_schedule
  on public.meetings (scheduled_date asc, scheduled_time asc);
create index if not exists idx_meetings_status
  on public.meetings (status);
create index if not exists idx_meetings_user_id
  on public.meetings (user_id);

drop trigger if exists trg_meetings_updated_at on public.meetings;
create trigger trg_meetings_updated_at
  before update on public.meetings
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 4. notifications (create if missing + add Phase 3 columns if pre-existing)
-- ============================================================================
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.app_users(id) on delete cascade,
  type text not null,
  priority text not null default 'medium'
    check (priority in ('low', 'medium', 'high')),
  title text not null,
  message text not null,
  action_href text,
  is_read boolean not null default false,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.notifications
  add column if not exists user_id uuid references public.app_users(id) on delete cascade,
  add column if not exists type text not null default 'system',
  add column if not exists priority text not null default 'medium',
  add column if not exists title text not null default '',
  add column if not exists message text not null default '',
  add column if not exists action_href text,
  add column if not exists is_read boolean not null default false,
  add column if not exists read_at timestamptz,
  add column if not exists created_at timestamptz not null default now();

create index if not exists idx_notifications_user_unread
  on public.notifications (user_id, is_read, created_at desc);

-- ============================================================================
-- 5. contact_settings (create if missing + add Phase 3 columns if pre-existing)
-- ============================================================================
create table if not exists public.contact_settings (
  id uuid primary key default gen_random_uuid(),
  phone text,
  whatsapp text,
  email text,
  telegram text,
  facebook text,
  instagram text,
  tiktok text,
  youtube text,
  office_location text,
  working_hours text,
  short_note text,
  published_fields text[] not null default array[
    'phone',
    'whatsapp',
    'email',
    'office_location',
    'working_hours'
  ],
  updated_by uuid references public.app_users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.contact_settings
  add column if not exists phone text,
  add column if not exists whatsapp text,
  add column if not exists email text,
  add column if not exists telegram text,
  add column if not exists facebook text,
  add column if not exists instagram text,
  add column if not exists tiktok text,
  add column if not exists youtube text,
  add column if not exists office_location text,
  add column if not exists working_hours text,
  add column if not exists short_note text,
  add column if not exists published_fields text[] not null default array[
    'phone',
    'whatsapp',
    'email',
    'office_location',
    'working_hours'
  ],
  add column if not exists updated_by uuid references public.app_users(id) on delete set null,
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();

drop trigger if exists trg_contact_settings_updated_at on public.contact_settings;
create trigger trg_contact_settings_updated_at
  before update on public.contact_settings
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 6. audit_logs & admin_notes
-- ============================================================================
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.app_users(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  ip_address text,
  user_agent text,
  created_at timestamptz not null default now()
);

alter table public.audit_logs
  add column if not exists actor_id uuid,
  add column if not exists action text,
  add column if not exists entity_type text,
  add column if not exists entity_id uuid,
  add column if not exists metadata jsonb not null default '{}'::jsonb,
  add column if not exists ip_address text,
  add column if not exists user_agent text,
  add column if not exists created_at timestamptz not null default now();

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'audit_logs_actor_id_fkey'
      and conrelid = 'public.audit_logs'::regclass
  ) then
    alter table public.audit_logs
      add constraint audit_logs_actor_id_fkey
      foreign key (actor_id) references public.app_users(id) on delete set null
      not valid;
  end if;
end $$;

create index if not exists idx_audit_logs_entity
  on public.audit_logs (entity_type, entity_id, created_at desc);
create index if not exists idx_audit_logs_action
  on public.audit_logs (action, created_at desc);
create index if not exists idx_audit_logs_actor
  on public.audit_logs (actor_id, created_at desc);

create table if not exists public.admin_notes (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid not null references public.app_users(id) on delete cascade,
  content text not null,
  note_date date not null default current_date,
  created_at timestamptz not null default now()
);

alter table public.admin_notes
  add column if not exists admin_id uuid,
  add column if not exists content text,
  add column if not exists note_date date not null default current_date,
  add column if not exists created_at timestamptz not null default now();

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'admin_notes_admin_id_fkey'
      and conrelid = 'public.admin_notes'::regclass
  ) then
    alter table public.admin_notes
      add constraint admin_notes_admin_id_fkey
      foreign key (admin_id) references public.app_users(id) on delete cascade
      not valid;
  end if;
end $$;

create index if not exists idx_admin_notes_admin_created
  on public.admin_notes (admin_id, created_at desc);

-- ============================================================================
-- 6b. app_users.preferred_language, listings.new_listing_notified, wanted_requests
-- ============================================================================
alter table public.app_users
  add column if not exists preferred_language text not null default 'English';

alter table public.listings
  add column if not exists new_listing_notified boolean not null default false;

update public.listings
set new_listing_notified = true
where published_at is not null
  and new_listing_notified = false;

create table if not exists public.wanted_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.app_users(id) on delete cascade,
  property_type text not null,
  listing_type text not null default 'sale',
  place text not null,
  budget numeric(14, 2)
    check (budget is null or budget >= 0),
  budget_text text,
  bedrooms integer
    check (bedrooms is null or bedrooms >= 0),
  details_text text,
  deadline_date date,
  deadline_option text,
  message text not null default '',
  language text not null default 'English'
    check (language in ('English', 'Afaan Oromo', 'አማርኛ')),
  client_name text,
  client_email text,
  client_phone text,
  status text not null default 'open'
    check (status in ('open', 'matched', 'closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.wanted_requests
  add column if not exists budget_text text,
  add column if not exists details_text text,
  add column if not exists deadline_date date,
  add column if not exists deadline_option text;

alter table public.wanted_requests
  drop constraint if exists wanted_requests_property_type_check;
alter table public.wanted_requests
  drop constraint if exists wanted_requests_listing_type_check;

create index if not exists idx_wanted_requests_status_type_created
  on public.wanted_requests (status, property_type, created_at desc);
create index if not exists idx_wanted_requests_user_id
  on public.wanted_requests (user_id, created_at desc);

drop trigger if exists trg_wanted_requests_updated_at on public.wanted_requests;
create trigger trg_wanted_requests_updated_at
  before update on public.wanted_requests
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 7. Row Level Security (RLS) on sensitive tables
-- ============================================================================
alter table public.saved_listings enable row level security;
alter table public.client_requests enable row level security;
alter table public.meetings enable row level security;
alter table public.notifications enable row level security;
alter table public.contact_settings enable row level security;
alter table public.audit_logs enable row level security;
alter table public.admin_notes enable row level security;
alter table public.wanted_requests enable row level security;

drop policy if exists "Public can view contact settings" on public.contact_settings;

-- ============================================================================
-- 7b. chat_messages (Floating help / contact chat between client and dealer)
-- ============================================================================
create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  client_user_id uuid not null references public.app_users(id) on delete cascade,
  sender_user_id uuid not null references public.app_users(id) on delete cascade,
  sender_role text not null
    check (sender_role in ('client', 'admin')),
  sender_name text,
  message text not null,
  language text not null default 'English'
    check (language in ('English', 'Afaan Oromo', 'አማርኛ')),
  is_read_by_admin boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.chat_messages
  add column if not exists sender_name text,
  add column if not exists language text not null default 'English',
  add column if not exists is_read_by_admin boolean not null default false,
  add column if not exists created_at timestamptz not null default now();

create index if not exists idx_chat_messages_client_created
  on public.chat_messages (client_user_id, created_at asc);
create index if not exists idx_chat_messages_created_desc
  on public.chat_messages (created_at desc);

alter table public.chat_messages enable row level security;

-- ============================================================================
-- 8. Reload PostgREST schema cache immediately
-- ============================================================================
notify pgrst, 'reload schema';
