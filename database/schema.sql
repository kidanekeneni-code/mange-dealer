-- ============================================================================
-- Mengistu Personal Dealer Platform — PostgreSQL / Supabase Schema (DRAFT)
-- ============================================================================
-- STATUS: Phase 1 documented draft (extended in Phase 3 for saved listings,
-- client requests, meetings, notifications, contact settings, and audit logs).
--
-- IMPORTANT:
--   * STILL A DRAFT — NOT yet executed or verified against a live Supabase project.
--   * Review carefully against any existing live Supabase tables before running.
--   * Row Level Security (RLS) is ENABLED on all 11 tables.
--   * The Express backend accesses Supabase with the server-side secret key
--     (never exposed to the frontend).
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- Shared trigger helper to maintain updated_at timestamps
-- ----------------------------------------------------------------------------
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
-- 1. app_users
-- ============================================================================
create table if not exists public.app_users (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null unique,
  phone text,
  password_hash text not null,
  role text not null default 'client'
    check (role in ('client', 'admin')),
  preferred_language text not null default 'English'
    check (preferred_language in ('English', 'Afaan Oromo', 'አማርኛ')),
  is_active boolean not null default true,
  last_active_at timestamptz,
  appear_online boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_app_users_role on public.app_users (role);
create index if not exists idx_app_users_role_last_active
  on public.app_users (role, last_active_at desc);

drop trigger if exists trg_app_users_updated_at on public.app_users;
create trigger trg_app_users_updated_at
  before update on public.app_users
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 2. listings
-- ============================================================================
create table if not exists public.listings (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  description text not null,
  category text not null
    check (category in ('real_estate', 'vehicle')),
  listing_type text not null
    check (listing_type in ('sale', 'rent')),
  price numeric(14, 2) not null
    check (price >= 0),
  currency text not null default 'ETB',
  city text not null,
  region text,
  address text,
  latitude double precision
    check (latitude is null or (latitude >= -90 and latitude <= 90)),
  longitude double precision
    check (longitude is null or (longitude >= -180 and longitude <= 180)),
  status text not null default 'draft'
    check (status in ('draft', 'published', 'reserved', 'sold', 'rented', 'archived')),
  featured boolean not null default false,
  new_listing_notified boolean not null default false,
  created_by uuid not null references public.app_users(id) on delete restrict,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint chk_vehicle_sale_only
    check (category <> 'vehicle' or listing_type = 'sale')
);

create index if not exists idx_listings_status_created_at
  on public.listings (status, created_at desc);
create index if not exists idx_listings_category_type
  on public.listings (category, listing_type);
create index if not exists idx_listings_created_by
  on public.listings (created_by);

drop trigger if exists trg_listings_updated_at on public.listings;
create trigger trg_listings_updated_at
  before update on public.listings
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 3. property_details (1:1 with real_estate listings)
-- ============================================================================
create table if not exists public.property_details (
  listing_id uuid primary key references public.listings(id) on delete cascade,
  property_type text not null,
  bedrooms integer check (bedrooms is null or bedrooms >= 0),
  bathrooms integer check (bathrooms is null or bathrooms >= 0),
  area_sqm numeric(12, 2) check (area_sqm is null or area_sqm >= 0),
  land_area_sqm numeric(12, 2) check (land_area_sqm is null or land_area_sqm >= 0),
  furnished boolean,
  parking_spaces integer check (parking_spaces is null or parking_spaces >= 0),
  floor_number integer,
  year_built integer,
  amenities text[] default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_property_details_updated_at on public.property_details;
create trigger trg_property_details_updated_at
  before update on public.property_details
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 4. vehicle_details (1:1 with vehicle listings)
-- ============================================================================
create table if not exists public.vehicle_details (
  listing_id uuid primary key references public.listings(id) on delete cascade,
  make text not null,
  model text not null,
  year integer,
  trim text,
  mileage_km integer check (mileage_km is null or mileage_km >= 0),
  fuel_type text,
  transmission text,
  body_type text,
  condition text,
  color text,
  engine_capacity_cc integer check (engine_capacity_cc is null or engine_capacity_cc > 0),
  drivetrain text,
  vin text,
  import_status text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_vehicle_details_updated_at on public.vehicle_details;
create trigger trg_vehicle_details_updated_at
  before update on public.vehicle_details
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 5. listing_media
-- ============================================================================
create table if not exists public.listing_media (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  media_type text not null
    check (media_type in ('image', 'video')),
  storage_path text not null unique,
  alt_text text,
  sort_order integer not null default 0,
  is_cover boolean not null default false,
  created_at timestamptz not null default now(),
  constraint chk_listing_media_cover_image_only
    check (not (is_cover and media_type <> 'image'))
);

create index if not exists idx_listing_media_listing_order
  on public.listing_media (listing_id, sort_order asc, created_at asc);

-- Enforce at most ONE cover image per listing at the database level
create unique index if not exists idx_listing_media_one_cover_per_listing
  on public.listing_media (listing_id)
  where (is_cover = true);

-- ============================================================================
-- 6. saved_listings
-- ============================================================================
create table if not exists public.saved_listings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.app_users(id) on delete cascade,
  listing_id uuid not null references public.listings(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, listing_id)
);

create index if not exists idx_saved_listings_user_id
  on public.saved_listings (user_id, created_at desc);

-- ============================================================================
-- 7. client_requests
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
    check (request_type in ('viewing', 'purchase', 'rent', 'enquiry', 'wanted')),
  category text,
  location text,
  budget text,
  preferred_date date,
  preferred_time text,
  deadline date,
  wanted_request_id uuid,
  message text not null,
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'declined', 'completed', 'new', 'contacted', 'in_progress')),
  admin_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_client_requests_status_created_at
  on public.client_requests (status, created_at desc);
create index if not exists idx_client_requests_user_id
  on public.client_requests (user_id);
create index if not exists idx_client_requests_listing_id
  on public.client_requests (listing_id);
create unique index if not exists idx_client_requests_wanted_request_id
  on public.client_requests (wanted_request_id)
  where wanted_request_id is not null;

drop trigger if exists trg_client_requests_updated_at on public.client_requests;
create trigger trg_client_requests_updated_at
  before update on public.client_requests
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 8. meetings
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
-- 9. notifications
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

create index if not exists idx_notifications_user_unread
  on public.notifications (user_id, is_read, created_at desc);

-- ============================================================================
-- 10. contact_settings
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

drop trigger if exists trg_contact_settings_updated_at on public.contact_settings;
create trigger trg_contact_settings_updated_at
  before update on public.contact_settings
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 11. audit_logs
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

create index if not exists idx_audit_logs_entity
  on public.audit_logs (entity_type, entity_id, created_at desc);
create index if not exists idx_audit_logs_action
  on public.audit_logs (action, created_at desc);
create index if not exists idx_audit_logs_actor
  on public.audit_logs (actor_id, created_at desc);

-- ============================================================================
-- 12. admin_notes
-- ============================================================================
create table if not exists public.admin_notes (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid not null references public.app_users(id) on delete cascade,
  content text not null,
  note_date date not null default current_date,
  created_at timestamptz not null default now()
);

create index if not exists idx_admin_notes_admin_created
  on public.admin_notes (admin_id, created_at desc);

-- ============================================================================
-- 13. wanted_requests ("Can't find what you're looking for?" client requests)
-- ============================================================================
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

create index if not exists idx_wanted_requests_status_type_created
  on public.wanted_requests (status, property_type, created_at desc);
create index if not exists idx_wanted_requests_user_id
  on public.wanted_requests (user_id, created_at desc);

drop trigger if exists trg_wanted_requests_updated_at on public.wanted_requests;
create trigger trg_wanted_requests_updated_at
  before update on public.wanted_requests
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 14. chat_messages (Floating help / contact chat between client and dealer)
-- ============================================================================
create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  client_user_id uuid not null references public.app_users(id) on delete cascade,
  sender_user_id uuid not null references public.app_users(id) on delete cascade,
  sender_role text not null
    check (sender_role in ('client', 'admin')),
  sender_name text,
  message text not null default '',
  message_type text not null default 'text'
    check (message_type in ('text', 'image', 'video', 'voice', 'location')),
  media_url text,
  media_mime_type text,
  media_duration_sec integer
    check (media_duration_sec is null or (media_duration_sec >= 0 and media_duration_sec <= 600)),
  location_lat double precision
    check (location_lat is null or (location_lat >= -90 and location_lat <= 90)),
  location_lng double precision
    check (location_lng is null or (location_lng >= -180 and location_lng <= 180)),
  location_label text,
  language text not null default 'English'
    check (language in ('English', 'Afaan Oromo', 'አማርኛ')),
  is_read_by_admin boolean not null default false,
  is_read_by_client boolean not null default false,
  delivered_at timestamptz,
  seen_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_chat_messages_client_created
  on public.chat_messages (client_user_id, created_at asc);
create index if not exists idx_chat_messages_created_desc
  on public.chat_messages (created_at desc);

-- ============================================================================
-- 15. password_reset_tokens (One-time password reset tokens, SHA-256 hashed)
-- ============================================================================
create table if not exists public.password_reset_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.app_users(id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_password_reset_tokens_user_created
  on public.password_reset_tokens (user_id, created_at desc);
create index if not exists idx_password_reset_tokens_expires_at
  on public.password_reset_tokens (expires_at);

-- ============================================================================
-- Atomic RPC: set_listing_cover(p_listing_id, p_media_id)
-- Enforces:
--   1. No cross-listing media (media must belong to p_listing_id -> MEDIA_NOT_FOUND)
--   2. Only images can be covers (media_type = 'image' -> ONLY_IMAGES_CAN_BE_COVER)
--   3. One cover per listing, updated atomically with row locks
-- ============================================================================
create or replace function public.set_listing_cover(
  p_listing_id uuid,
  p_media_id uuid
)
returns public.listing_media
language plpgsql
security definer
set search_path = public
as $$
declare
  v_target public.listing_media;
  v_updated public.listing_media;
begin
  -- Lock all media rows for this listing to serialize concurrent cover changes
  perform id
  from public.listing_media
  where listing_id = p_listing_id
  for update;

  -- Verify the media exists and belongs strictly to p_listing_id (no cross-listing media)
  select *
  into v_target
  from public.listing_media
  where id = p_media_id
    and listing_id = p_listing_id;

  if not found then
    raise exception 'MEDIA_NOT_FOUND';
  end if;

  -- Enforce that only images can be set as cover
  if v_target.media_type <> 'image' then
    raise exception 'ONLY_IMAGES_CAN_BE_COVER';
  end if;

  -- Clear any existing cover on this listing first (respects unique partial index)
  update public.listing_media
  set is_cover = false
  where listing_id = p_listing_id
    and is_cover = true
    and id <> p_media_id;

  -- Atomically promote the target image to cover
  update public.listing_media
  set is_cover = true
  where id = p_media_id
    and listing_id = p_listing_id
  returning * into v_updated;

  return v_updated;
end;
$$;

revoke all on function public.set_listing_cover(uuid, uuid) from public, anon, authenticated;
grant execute on function public.set_listing_cover(uuid, uuid) to service_role;

-- ============================================================================
-- Row Level Security (RLS) — ENABLED on all 11 tables
-- ============================================================================
-- Default posture: deny all direct anon/authenticated access unless explicitly
-- permitted below. The Express API uses the server-side service-role key and
-- enforces JWT + role checks on every protected route.
-- ============================================================================
alter table public.app_users enable row level security;
alter table public.listings enable row level security;
alter table public.property_details enable row level security;
alter table public.vehicle_details enable row level security;
alter table public.listing_media enable row level security;
alter table public.saved_listings enable row level security;
alter table public.client_requests enable row level security;
alter table public.meetings enable row level security;
alter table public.notifications enable row level security;
alter table public.contact_settings enable row level security;
alter table public.audit_logs enable row level security;
alter table public.admin_notes enable row level security;
alter table public.wanted_requests enable row level security;
alter table public.chat_messages enable row level security;
alter table public.password_reset_tokens enable row level security;

-- Public read access ONLY for published listings and their related records
drop policy if exists "Public can view published listings" on public.listings;
create policy "Public can view published listings"
  on public.listings
  for select
  to anon, authenticated
  using (status = 'published');

drop policy if exists "Public can view published property details" on public.property_details;
create policy "Public can view published property details"
  on public.property_details
  for select
  to anon, authenticated
  using (
    exists (
      select 1
      from public.listings l
      where l.id = property_details.listing_id
        and l.status = 'published'
    )
  );

drop policy if exists "Public can view published vehicle details" on public.vehicle_details;
create policy "Public can view published vehicle details"
  on public.vehicle_details
  for select
  to anon, authenticated
  using (
    exists (
      select 1
      from public.listings l
      where l.id = vehicle_details.listing_id
        and l.status = 'published'
    )
  );

drop policy if exists "Public can view published listing media" on public.listing_media;
create policy "Public can view published listing media"
  on public.listing_media
  for select
  to anon, authenticated
  using (
    exists (
      select 1
      from public.listings l
      where l.id = listing_media.listing_id
        and l.status = 'published'
    )
  );

-- Public contact settings are served exclusively through GET /api/settings/contact
-- so only admin-published fields (published_fields) are exposed.
drop policy if exists "Public can view contact settings" on public.contact_settings;

-- Sensitive tables (app_users, saved_listings, client_requests, meetings,
-- notifications, contact_settings, audit_logs) intentionally have NO
-- anon/authenticated policies because custom JWT auth and field-level
-- publication filtering are enforced by the Express backend.

-- ============================================================================
-- First Administrator Bootstrap (MANUAL POST-DEPLOY STEP — COMMENTED OUT)
-- ============================================================================
-- Never seed hardcoded passwords in SQL or source code. Instead:
--   1. Deploy the backend with your live Supabase credentials and JWT_SECRET.
--   2. Register Mengistu's real email + strong password through the normal
--      client registration flow (POST /api/auth/register or /login -> Create Account).
--   3. In the Supabase SQL Editor, promote that exact account to 'admin':
--
--   update public.app_users
--   set role = 'admin', updated_at = now()
--   where email = lower('<ADMIN_EMAIL_HERE>')
--     and is_active = true;
--
--   4. Verify the promotion returned 1 row, then sign in at /login -> /admin.
--
-- Storage Bucket Reminder:
--   Create a Supabase Storage bucket named `listing-media` with public read
--   access for published listing media URLs and writes restricted to the
--   backend service-role key (no direct anon/authenticated writes).
-- ============================================================================
