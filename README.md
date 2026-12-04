# Mengistu Personal Dealer Platform

A personal dealer web application for browsing verified real estate rentals & sales and vehicle sales, saving favorites, submitting viewing/buying requests, scheduling appointments, and managing listings through a role-protected admin panel.

Final pricing and deal agreements happen directly with Mengistu by phone, WhatsApp, email, or in-person appointment — there is intentionally no in-app bidding or online price negotiation chat.

---

## Tech Stack

- **Frontend** (`frontend/mange-dealer-web`): Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4
  - Three-language UI (**English**, **Afaan Oromo**, **አማርኛ**) via a shared dictionary (`src/lib/i18n.ts`)
  - Light (default red-and-white) and Dark theme toggle persisted in `localStorage`
  - Optional interactive Google Maps on `/listings/[id]` and `/about/contact` with graceful address-link fallback
  - Zero-dependency chronological list and month calendar for client & admin meetings
  - Photo & video gallery playback (`20 images / 5 MB max`, `5 videos / 50 MB max`)
- **Backend** (`backend/mange-dealer-api`): Node.js, Express 5, TypeScript, `helmet`, `cors`, `express-rate-limit`, `bcryptjs`, `jsonwebtoken`, `multer`, `file-type`, `@supabase/supabase-js`
- **Database & Storage** (`database/schema.sql`): PostgreSQL / Supabase (11 tables with Row Level Security enabled, atomic `set_listing_cover` RPC, and `listing-media` storage bucket)

---

## Project Layout

```text
.
├── .env.example                    # Complete list of backend + frontend env variable names (empty)
├── package.json                    # Monorepo workspace root
├── database/
│   └── schema.sql                  # Draft PostgreSQL / Supabase schema (11 tables, RLS, RPC, admin bootstrap note)
├── docs/
│   ├── DEPLOYMENT.md               # Pre-launch deployment checklist for Supabase, env vars, and verification
│   └── SECURITY.md                 # Security architecture, known limitations, and secret rotation guide
├── backend/
│   └── mange-dealer-api/           # Express 5 REST API (TypeScript)
│       └── src/
│           ├── app.ts              # Express app, Helmet, CORS, rate limiters, routes
│           ├── config/             # env.ts & lazy Supabase client
│           ├── controllers/        # auth, listing, media, saved, request, meeting, notification, settings, audit
│           ├── middleware/         # authenticate, requireAdmin, rateLimit, upload, error handling
│           ├── routes/             # REST route definitions under /api/*
│           ├── services/           # audit_logs & notifications services
│           └── utils/              # authCookie, validation, apiError, asyncHandler
└── frontend/
    └── mange-dealer-web/           # Next.js 16 web application
        └── src/
            ├── app/                # Public pages, /login, /dashboard/*, /admin/*
            ├── components/         # Navbars, Auth guards, LocationMap, MeetingCalendarMonth, Theme toggle
            ├── data/               # Clearly marked preview fallback data for unconfigured API mode
            └── lib/                # api.ts, auth.ts, i18n.ts, language.ts, theme.ts
```

---

## Running Locally

### Prerequisites
- Node.js 20+ (and npm or Bun)

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment variables (optional for Demo Preview Mode)
Copy `.env.example` to `.env` in the backend and/or `.env.local` in the frontend when connecting to a live Supabase project. **Never commit `.env` files.**

### 3. Start the frontend (port 3000)
```bash
npm run dev
```

### 4. Start the backend API (default port 5000)
In a separate terminal:
```bash
npm run dev --workspace=backend/mange-dealer-api
```

### 5. Build & lint checks
```bash
npm run build --workspace=backend/mange-dealer-api
npm run build --workspace=frontend/mange-dealer-web
npm run lint --workspace=frontend/mange-dealer-web
```

---

## Environment Variables (Names Only)

All variable names are declared empty in `/.env.example`. Never commit real values.

### Backend (`backend/mange-dealer-api`)
| Variable | Purpose |
|---|---|
| `NODE_ENV` | Runtime mode (`development` or `production`) |
| `PORT` | Backend listening port (defaults to `5000`) |
| `FRONTEND_URL` | Exact allowed frontend origin(s) for CORS & cookie CSRF checks (comma-separated, never `*`) |
| `JWT_SECRET` | High-entropy signing secret for HS256 JWTs |
| `JWT_EXPIRES_IN` | Token & cookie lifetime (defaults to `7d`) |
| `MAX_IMAGE_SIZE_MB` | Max image upload size in MB (defaults to `5`) |
| `MAX_VIDEO_SIZE_MB` | Max video upload size in MB (defaults to `50`) |
| `MAX_IMAGES_PER_LISTING` | Max images per listing (defaults to `20`) |
| `MAX_VIDEOS_PER_LISTING` | Max videos per listing (defaults to `5`) |
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_SECRET_KEY` | Server-side Supabase service-role/secret key (backend only, never exposed to browser) |

### Frontend (`frontend/mange-dealer-web`)
| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_API_URL` | Base URL of the Express backend API (e.g. `http://localhost:5000` or `https://api.example.com`) |
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` | Optional browser-restricted Google Maps JavaScript API key |

---

## Demo Mode & Unconfigured API Behavior

The platform is designed to remain inspectable and crash-free before live credentials are supplied:

- **Backend without Supabase credentials**: Starts cleanly with a warning and an ephemeral in-memory JWT secret. `GET /api/health` returns `200 OK`; database-dependent endpoints (including `GET /api/database/test`) return `503 Service Unavailable`.
- **Frontend without `NEXT_PUBLIC_API_URL`**:
  - Public pages (`/explore`, `/listings/[id]`, `/about/contact`) display clearly marked preview fallback data with a visible notice banner.
  - `/login` allows entering clearly marked **Demo Preview Mode** (client or admin) using local browser storage so dashboards can be reviewed without a live backend. Demo sessions are automatically disabled whenever `NEXT_PUBLIC_API_URL` is configured.
- **Google Maps without `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` (or without coordinates)**: Renders a clean address card with an `"Open in Google Maps ↗"` link instead of loading the Maps script or showing a broken container.

---

## Additional Documentation

- **[Deployment Preparation Checklist](docs/DEPLOYMENT.md)** — Required steps before going live.
- **[Security Architecture & Key Rotation](docs/SECURITY.md)** — Roles, protections, known limitations, and rotation procedures.
