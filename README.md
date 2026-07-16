# Zanzibar Admin — Property & Construction

A production-grade internal admin dashboard for a Zanzibar property & construction
platform. It manages three resources — **listings** (land & houses for sale),
**fundis** (skilled construction workers), and **requests** (customer job requests
to fundis) — behind JWT-protected admin auth.

- **Backend:** NestJS + TypeScript + Prisma + PostgreSQL
- **Frontend:** Vite + React + TypeScript + Tailwind (shadcn/ui-style components) + TanStack React Query + React Router
- **Design:** custom navy + ochre theme (see [`DESIGN.md`](./DESIGN.md)), not the default shadcn palette

```
zanzibar-admin/
├─ backend/     NestJS API (auth, listings, fundis, uploads)
├─ frontend/    React admin dashboard
├─ PRODUCT.md   Product/brand strategy
└─ DESIGN.md    Visual design system
```

---

## Prerequisites

- **Node.js** ≥ 18 (developed on Node 24)
- **PostgreSQL** ≥ 14 running locally (developed on PostgreSQL 17)
- npm

---

## 1. Backend setup

```bash
cd backend
cp .env.example .env          # then edit values (see below)
npm install
```

### Configure the database

Edit `backend/.env` and set `DATABASE_URL` to your local Postgres. The default
assumes user `postgres` / password `postgres`:

```
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/zanzibar_admin?schema=public"
JWT_SECRET="change-me-to-a-long-random-secret"   # e.g. `openssl rand -hex 32`
```

The database (`zanzibar_admin`) is created automatically by the migration step —
you do **not** need to create it by hand.

### Create schema + seed sample data

```bash
npm run prisma:generate       # generate the Prisma client
npm run prisma:migrate        # create the DB + apply migrations (name it e.g. "init")
npm run db:seed               # seed an admin user + sample listings & fundis
```

Seeding creates an admin from the `SEED_ADMIN_*` values in `.env`:

```
Email:    admin@zanzibar.local
Password: admin1234
```

> Change these before any real use. To wipe and reseed: `npm run db:reset`.

### Run the API

```bash
npm run start:dev             # watch mode, http://localhost:3001/api
```

Health check: `GET http://localhost:3001/api/health`

---

## 2. Frontend setup

In a second terminal:

```bash
cd frontend
cp .env.example .env          # can be left as-is for local dev
npm install
npm run dev                   # http://localhost:5173
```

The Vite dev server proxies `/api` and `/uploads` to the backend on port 3001,
so no CORS setup is needed locally. Open **http://localhost:5173** and sign in
with the seeded admin credentials above.

---

## Environment variables

### Backend (`backend/.env`)

| Variable | Purpose | Default |
|---|---|---|
| `DATABASE_URL` | Postgres connection string | `postgresql://postgres:postgres@localhost:5432/zanzibar_admin` |
| `PORT` | API port | `3001` |
| `CORS_ORIGIN` | Allowed frontend origin(s), comma-separated | `http://localhost:5173` |
| `JWT_SECRET` | Secret for signing JWTs | _change me_ |
| `JWT_EXPIRES_IN` | Token lifetime | `7d` |
| `SEED_ADMIN_EMAIL` / `_PASSWORD` / `_NAME` | Seed admin credentials | `admin@zanzibar.local` / `admin1234` |
| `STORAGE_DRIVER` | `local` or `s3` | `local` |
| `UPLOADS_DIR` | Local uploads folder | `uploads` |
| `PUBLIC_BASE_URL` | Base URL used to build public photo URLs | `http://localhost:3001` |

### Frontend (`frontend/.env`)

| Variable | Purpose | Default |
|---|---|---|
| `VITE_API_URL` | API base URL. Leave **blank** to use the dev proxy. | _(blank)_ |

---

## API overview

All endpoints are prefixed with `/api`. Everything except `POST /auth/login` and
`GET /health` requires a `Authorization: Bearer <token>` header.

| Method | Path | Description |
|---|---|---|
| `POST` | `/auth/login` | Email/password login → `{ accessToken, user }` |
| `GET` | `/auth/me` | Current admin profile |
| `GET` | `/listings` | List (paginate/filter/search/sort) |
| `GET` | `/listings/stats` | Dashboard counts |
| `GET` | `/listings/:id` | Single listing |
| `POST` | `/listings` | Create |
| `PATCH` | `/listings/:id` | Update |
| `DELETE` | `/listings/:id` | Delete (removes photos) |
| `GET` | `/fundis` | List (paginate/filter/search/sort) |
| `GET` | `/fundis/stats` | Counts by trade |
| `GET/POST/PATCH/DELETE` | `/fundis[...]` | CRUD (same shape as listings) |
| `GET` | `/requests` | Customer→fundi requests (paginate/filter/search/sort) |
| `GET` | `/requests/stats` | Counts by status |
| `GET/POST/PATCH/DELETE` | `/requests[...]` | CRUD; `PATCH` moves status through the lifecycle |
| `POST` | `/uploads/image` | Upload one image → `{ key, url }` |
| `POST` | `/uploads/images` | Upload up to 12 images |

**List query params:** `page`, `pageSize`, `search`, `sortBy`, `sortOrder`,
plus `listingType` / `status` / `area` (listings), `trade` / `area` (fundis),
or `status` / `fundiId` / `area` (requests).

**Fundi request lifecycle:** a customer requests a specific fundi; the fundi
accepts/rejects from their (future) mobile app, and the admin oversees everything.
`status` is one of `pending → accepted | rejected → completed | cancelled`.

**Consistent error shape:**

```json
{
  "statusCode": 400,
  "error": "Bad Request",
  "message": "Validation failed",
  "details": ["Price must be greater than 0."],
  "path": "/api/listings",
  "timestamp": "2026-07-02T10:00:00.000Z"
}
```

---

## Photo storage

Uploads are stored on local disk (`backend/uploads/`) and served at
`/uploads/<key>`. The `StorageService` abstracts this behind opaque keys, so
switching to S3-compatible storage later means implementing the `s3` branch in
`backend/src/uploads/storage.service.ts` and setting `STORAGE_DRIVER=s3` — no
changes to the listings/fundis code.

---

## Production build

```bash
# Backend
cd backend && npm run build && npm run prisma:deploy && npm run start:prod

# Frontend
cd frontend && npm run build     # outputs static assets to frontend/dist
```

For production, host `frontend/dist` behind any static server/CDN and point
`VITE_API_URL` at the deployed API origin (and add that origin to the backend
`CORS_ORIGIN`).

---

## Scripts reference

**Backend:** `start:dev`, `start:prod`, `build`, `prisma:generate`,
`prisma:migrate`, `prisma:deploy`, `db:seed`, `db:reset`, `prisma:studio`.

**Frontend:** `dev`, `build`, `preview`, `lint`.
