# Security Model & Operational Guide

This document describes the security controls built into the Mengistu Personal Dealer Platform, known limitations to plan around before production launch, and procedures for rotating secrets.

---

## 1. Roles & Access Control

| Role | Capabilities | Enforcement |
|---|---|---|
| **Public Visitor** | Browse published listings (`status = 'published'`), view published contact settings, view About / How It Works pages. | Backend queries filter by `status = 'published'`; contact endpoint returns only admin-selected `published_fields`. |
| **Client** (`role = 'client'`) | Register (`POST /api/auth/register` always assigns `client`), save/unsave listings, submit and view own requests, view/reschedule/cancel own meetings, read own notifications. | Express `authenticate` middleware verifies HS256 JWT + live `app_users.is_active` and `role` on every request. Ownership checks (`user_id = actorId`) isolate client records. |
| **Administrator** (`role = 'admin'`) | Manage all listings (draft/published/archived/sold/rented), upload/reorder/delete media and set cover images, review all client requests, schedule/complete/cancel meetings, manage public contact settings, read audit logs. | Express `authenticate` + `requireAdmin` middleware on all admin API endpoints. Frontend `AdminAuthGuard` verifies live `GET /api/auth/me` before mounting any `/admin/*` view and blocks non-admin users with a `403` screen without fetching admin data. |

---

## 2. Safeguards Implemented

- **Password Hashing**: Passwords are hashed with `bcryptjs` (12 salt rounds), bounded to 8–72 characters, and never returned in API responses (`password_hash` is stripped from all payloads). Login uses generic invalid-credential messages so attackers cannot enumerate registered emails.
- **JWT Verification & Active-User Check**: Tokens are signed and verified strictly with `HS256` (`algorithm: "HS256"` / `algorithms: ["HS256"]`). Every authenticated request queries `app_users` to confirm the account still exists, `is_active = true`, and has a valid role — deactivating a user revokes access immediately.
- **HttpOnly Session Cookie Support**: `POST /api/auth/login` and `POST /api/auth/register` set an `HttpOnly` cookie (`mengistu_session`; `SameSite=None; Secure; Partitioned` in production, `SameSite=Lax` in local HTTP dev), and `POST /api/auth/logout` clears it. When cookie auth is used on mutating requests (`POST`, `PUT`, `PATCH`, `DELETE`), the backend enforces a strict `Origin` header match against `FRONTEND_URL` to protect against cross-site request forgery.
- **Rate Limiting**:
  - Global limiter: `300` requests per `15` minutes per IP.
  - Auth limiter (`/api/auth/login`, `/api/auth/register`): `20` requests per `15` minutes per IP.
  - Production sets `app.set("trust proxy", 1)` so rate limiting and audit IP logging inspect the real client IP behind reverse proxies.
- **Security Headers & CORS**:
  - `helmet` sets standard browser security headers.
  - `cors` enforces an explicit allowlist parsed from `FRONTEND_URL` (wildcards `*` and non-HTTP(S) values are rejected).
- **Input Validation & Parameterized Queries**:
  - All database queries use Supabase's parameterized PostgREST / RPC client (no raw string-concatenated SQL).
  - UUID route/body parameters are validated before querying; numeric ranges, dates/times (including future-only scheduling rules), enum values, URL schemes (`http:`/`https:` only — `javascript:`/`data:` rejected), and string lengths are validated server-side.
  - Raw database error messages are logged server-side only and never leaked to clients.
- **Media Upload Protections**:
  - Admin-only routes (`authenticate` + `requireAdmin`).
  - Streaming size caps (`5 MB` per image, `50 MB` per video) and per-listing count limits (`20` images, `5` videos).
  - Real file-content **magic-byte verification** via `file-type` (`fileTypeFromBuffer`), rejecting mismatched MIME types.
  - Randomized UUID storage filenames (`<listingId>/<uuid>.<ext>`); automatic storage rollback if DB insert fails.
  - Atomic `set_listing_cover` PostgreSQL RPC ensures only images can be covers and prevents cross-listing cover hijacking.
- **Audit Logging**: Administrative actions write to `audit_logs`, and `audit.service.ts` recursively strips any metadata keys matching `password|secret|token|authorization|cookie|api_key|private_key|hash`.
- **Database Row Level Security (RLS)**: `database/schema.sql` enables RLS on all 11 tables. Sensitive tables (`app_users`, `saved_listings`, `client_requests`, `meetings`, `notifications`, `contact_settings`, `audit_logs`) have zero `anon`/`authenticated` policies, ensuring direct browser access with the anon key cannot read or mutate them.
- **Secrets Hygiene**: `.gitignore` excludes `.env` and `.env.*` while keeping `!.env.example` (names only). No keys, passwords, or tokens are hardcoded in source code or demo fixtures.

---

## 3. Known Limitations & Recommended Production Improvements

### `localStorage` JWT Storage (`mengistuAuthToken`) — Honest Risk Assessment
- **Current behavior**: The frontend currently stores the JWT in `localStorage` under `mengistuAuthToken` and sends it as `Authorization: Bearer <token>`.
- **Risk**: Because `localStorage` is readable by JavaScript running in the frontend origin, **any cross-site scripting (XSS) vulnerability** in the frontend or a compromised third-party script could steal the active session token until it expires.
- **Why it remains in this checkpoint**: The frontend (`localhost:3000`) and backend (`localhost:5000`) run on separate origins in local development and across 12 authenticated dashboard/admin pages that currently pass the Bearer token explicitly. Removing it without a reverse proxy would break local cross-port HTTP cookie delivery and require refactoring every dashboard API caller.
- **Mitigation already in place**:
  - Zero untrusted `dangerouslySetInnerHTML` sinks (the single inline script in `layout.tsx` is a static constant reading only `"light"`/`"dark"` from `localStorage`).
  - External URLs (`map_link`, social links, redirect `next` paths) are strictly validated against safe schemes and same-origin relative paths.
  - The backend **already emits and verifies** the `HttpOnly` `mengistu_session` cookie (with CSRF `Origin` checks and `POST /api/auth/logout`).
- **Recommended next step for production**:
  1. Serve the frontend and backend under the same site (for example, proxy `/api/*` through the Next.js host or use `app.yourdomain.com` + `api.yourdomain.com` over HTTPS).
  2. Update `frontend/mange-dealer-web/src/lib/api.ts` to send `credentials: "include"` on all API calls, call `POST /api/auth/logout` on sign-out, and stop writing the JWT to `localStorage` in `src/lib/auth.ts`.

### Other Production Notes
- **In-memory rate limiting**: `express-rate-limit` uses an in-memory store by default. If scaling the backend across multiple instances, configure a shared store (e.g. Redis).
- **No password-reset email flow yet**: Password resets for locked-out users require admin/database intervention until a transactional email provider is connected.
- **Schema draft status**: `database/schema.sql` has not yet been applied to a live Supabase project; verify RLS and storage policies immediately after applying it.

---

## 4. Rotating Secrets & Keys

### Rotating `JWT_SECRET`
1. Generate a new 32+ byte random secret (`openssl rand -hex 32`).
2. Update `JWT_SECRET` in the backend hosting environment and restart the backend service.
3. **Impact**: All currently signed JWTs (both Bearer tokens and `mengistu_session` cookies) are immediately invalidated; signed-in clients and admins will simply sign in again cleanly.

### Rotating `SUPABASE_SECRET_KEY`
1. In the Supabase Dashboard (**Project Settings → API**), generate/roll the server-side secret / service-role key.
2. Update `SUPABASE_SECRET_KEY` in the backend hosting environment and restart the backend service.
3. Confirm `GET /api/database/test` returns `200 OK` and verify the old key is revoked in Supabase.
4. Never place `SUPABASE_SECRET_KEY` in frontend env vars or any `NEXT_PUBLIC_*` variable.

### Rotating `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`
1. Create a new key in Google Cloud Console with the same **HTTP referrer** restriction and **Maps JavaScript API** restriction.
2. Update `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` in the frontend environment and trigger a fresh frontend build (Next.js inlines `NEXT_PUBLIC_*` variables at build time).
3. Verify maps load on `/listings/[id]` and `/about/contact`, then delete the old key in Google Cloud Console.
