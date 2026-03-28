# Nobia Wax

Full-stack booking platform for Nobia Wax, a luxury waxing studio. Built with Next.js 14 (App Router), Tailwind CSS, Supabase, and Framer Motion.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| Styling | Tailwind CSS + Framer Motion |
| Database | Supabase (PostgreSQL) |
| Fonts | Cormorant Garamond + DM Sans |
| Notifications | (email) |

---

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Environment variables

Create `.env.local` with:

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY` | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (server-only) |
| `NEXT_PUBLIC_SITE_URL` | Live domain (e.g. `https://nobiawax.com`) |
| `ADMIN_SECRET` | Admin panel password — make it strong |
| `RESEND_API_KEY` | (Optional) Email confirmations via Resend |

### 3. Database

Run `supabase/schema.sql` in the Supabase SQL editor. Creates all tables and seeds 18 services + 4 policies.

### 4. Run

```bash
npm run dev
# http://localhost:3000
```

---

## Features

### Client-facing (`/`)

- Typewriter hero with logo
- Service menu — live from Supabase, grouped by category (Face, Body, Intimate, Packages)
- Multi-select cart with sticky booking bar
- Policy agreement modal before checkout
- Calendar + time slot picker — only open days and hours shown (configured in `src/lib/business-hours.ts`)
- Customer details form with validation
- Checkout summary + confirmation
- Footer with address, hours, contact, social links

### Admin panel (`/admin`)

Password-protected (cookie session, 7-day expiry).

- **Appointments** — filterable list with full booking details, status management, deposit tracking
- **Revenue** — date-range filter (7d / 30d / all / custom), summary cards, payment table
- **Services** — add, edit, hide/show, delete services
- **Policies** — manage booking policies shown to clients
- **Availability** — day navigator (prev/next), block or open individual slots or entire day; closed days shown automatically based on business hours

### Availability system

Open slots are derived from `src/lib/business-hours.ts` — no database rows needed for available slots. Only exceptions are stored:

- When a booking is created → its time slot is blocked in `time_slots`
- When a booking is cancelled → the slot is freed
- Admin can manually block/unblock additional slots

To change opening hours, edit `BUSINESS_HOURS` in `src/lib/business-hours.ts`.

---

## API Routes

| Method | Route | Description |
|---|---|---|
| `POST` | `/api/bookings` | Create booking (blocks slot automatically) |
| `PATCH` | `/api/bookings/[id]` | Update status or deposit; frees slot on cancel |
| `GET` | `/api/availability?date=` | Returns blocked slots for a date |
| `POST/DELETE/GET` | `/api/admin/availability` | Admin slot management |
| `POST/PATCH/DELETE` | `/api/admin/services` | Service CRUD |
| `POST/PATCH/DELETE` | `/api/admin/policies` | Policy CRUD |
| `POST` | `/api/admin/login` | Set admin session cookie |
| `DELETE` | `/api/admin/login` | Clear admin session cookie |
| `POST` | `/api/notifications` | Fire email + SMS confirmation (stub) |

---

## Database Schema

```
services    — id, name, description, category, duration, duration_minutes, price, image_url, is_active, sort_order
policies    — id, type, title, body, sort_order
bookings    — id, customer_name/phone/email, appointment_at, service_ids[], total_price, deposit_paid, status, appointment_note, policy_accepted
time_slots  — id, slot_date, slot_time, is_available
```

Row Level Security is enabled. Public can read `services`, `policies`, `time_slots` and insert `bookings`. All other operations require the service role key.

---

## Deployment

```bash
npm run build && npm start
```
