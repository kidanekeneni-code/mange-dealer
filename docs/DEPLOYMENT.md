# Deployment Preparation Checklist

This document is a **pre-launch checklist** for taking the Mengistu Personal Dealer Platform live. Complete every section in order before pointing public traffic to the application.

---

## 1. Provision & Initialize Supabase

1. Create or select the production Supabase project.
2. Open the **Supabase SQL Editor** and review `database/schema.sql` against any pre-existing tables.
3. Run `database/schema.sql` to create:
   - All **11 tables** (`app_users`, `listings`, `property_details`, `vehicle_details`, `listing_media`, `saved_listings`, `client_requests`, `meetings`, `notifications`, `contact_settings`, `audit_logs`).
   - Database constraints (including `chk_vehicle_sale_only` and single-cover unique partial index `idx_listing_media_one_cover_per_listing`).
   - **Row Level Security (RLS)** enabled on all 11 tables, with public read policies scoped strictly to `status = 'published'` listings and their media/details.
   - The atomic `public.set_listing_cover(p_listing_id, p_media_id)` RPC (revoked from `public`, `anon`, and `authenticated`; granted only to `service_role`).
4. Verify in Supabase **Database → Tables** that RLS is marked **Enabled** on all 11 tables.

## 2. Configure Supabase Storage (`listing-media`)

1. In Supabase **Storage**, create a bucket named `listing-media`.
2. Enable **Public read** on `listing-media` (so published listing photos and videos load cleanly via `getPublicUrl`).
3. Keep **INSERT / UPDATE / DELETE** restricted to the server-side `service_role` key only — do **not** allow anonymous or browser-direct uploads to the bucket. All uploads must pass through `POST /api/listings/:id/media` so admin auth, file count limits, size caps, and magic-byte verification are enforced.

## 3. Configure Environment Variables

Set these variables in your hosting providers' secret managers (never commit `.env` files to Git):

### Backend (`backend/mange-dealer-api`)
- `NODE_ENV` = `production`
- `PORT` = host-assigned port (e.g. `5000` or platform default)
- `FRONTEND_URL` = exact HTTPS origin of the deployed frontend (e.g. `https://yourdomain.com`, no trailing slash, never `*`)
- `JWT_SECRET` = freshly generated cryptographically random secret (at least 32 bytes / 64 hex chars, e.g. `openssl rand -hex 32`)
- `JWT_EXPIRES_IN` = `7d` (or shorter, e.g. `24h`, for stricter sessions)
- `MAX_IMAGE_SIZE_MB` = `5`
- `MAX_VIDEO_SIZE_MB` = `50`
- `MAX_IMAGES_PER_LISTING` = `20`
- `MAX_VIDEOS_PER_LISTING` = `5`
- `SUPABASE_URL` = your Supabase project URL (`https://<project-ref>.supabase.co`)
- `SUPABASE_SECRET_KEY` = your Supabase server-side secret / service-role key (**backend only**)

### Frontend (`frontend/mange-dealer-web`)
- `NEXT_PUBLIC_API_URL` = exact HTTPS origin of the deployed Express backend (e.g. `https://api.yourdomain.com`)
- `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` = *(optional)* Google Cloud Maps JavaScript API key:
  1. In Google Cloud Console → **APIs & Services → Credentials**, create a dedicated browser key.
  2. Under **Application restrictions**, select **Websites** and restrict it strictly to your production domain(s) (e.g. `https://yourdomain.com/*`).
  3. Under **API restrictions**, restrict the key strictly to **Maps JavaScript API**.
  4. Set a monthly billing budget/alert in Google Cloud Billing.

## 4. Bootstrap the First Administrator Account

Never hardcode admin passwords in SQL or source code:

1. Start the deployed backend with live Supabase credentials and `JWT_SECRET`.
2. Register Mengistu's real email and strong password through the standard registration page (`/login` → **Create Account**) or `POST /api/auth/register`.
3. In the Supabase SQL Editor, run the promotion query documented at the bottom of `database/schema.sql`:
   ```sql
   update public.app_users
   set role = 'admin', updated_at = now()
   where email = lower('<ADMIN_EMAIL_HERE>')
     and is_active = true;
   ```
4. Confirm `1 row updated`.
5. Sign in at `/login` and verify `/admin` loads cleanly (and that a second non-admin client account receives a `403 — Admin Access Only` screen at `/admin` and `403` from `/api/listings/admin`).

## 5. Initialize Public Contact Settings

1. Sign in as the administrator and open `/admin/settings`.
2. Enter the official phone, WhatsApp, email, office location, working hours, and select which fields should be visible publicly.
3. Confirm `GET /api/settings/contact` and `/about/contact` show **only** the selected published fields.

## 6. Pre-Launch Verification Commands

Run these checks locally before building release artifacts:

```bash
# 1. Dependency audit (read-only)
bun audit

# 2. Backend TypeScript build
npm run build --workspace=backend/mange-dealer-api

# 3. Frontend production build
NODE_ENV=production npm run build --workspace=frontend/mange-dealer-web

# 4. Frontend ESLint check
npm run lint --workspace=frontend/mange-dealer-web
```

After deploying the backend and frontend, run these live smoke tests against your production URLs:

```bash
# Backend health & DB connectivity
curl -i https://<API_HOST>/api/health           # Expect 200
curl -i https://<API_HOST>/api/database/test    # Expect 200 once Supabase is connected

# Auth & admin route protection
curl -i https://<API_HOST>/api/listings/admin   # Expect 401 unauthenticated
curl -i https://<API_HOST>/api/admin/audit-logs # Expect 401 unauthenticated
curl -i https://<API_HOST>/api/listings/not-a-uuid # Expect 404

# Frontend key routes
for path in "/" "/explore" "/login" "/how-it-works" "/about/contact" "/dashboard" "/admin"; do
  curl -s -o /dev/null -w "%{http_code} ${path}\n" "https://<WEB_HOST>${path}"
done
```

Also manually verify in a real browser:
- Switching between **English**, **Afaan Oromo**, and **አማርኛ** updates navigation and page headings while leaving listing titles/descriptions untouched.
- Switching between **Light** (default) and **Dark** themes persists across page reloads without clipping the landing hero on desktop (`1440×900`) or mobile (`390×844`).
- Uploading an image + video to a draft listing, setting the cover image, verifying cover rejection on video, and checking video playback controls on `/listings/[id]`.
- Confirming `/listings/[id]` and `/about/contact` render the Google Map when coordinates + key are present and fall back gracefully when coordinates are absent.
