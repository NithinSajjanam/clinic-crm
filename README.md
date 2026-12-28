# Clinic Lead CRM — Next.js + TypeScript

A CRM for dental / skin / hair / aesthetic clinics that lose patients in the gap
between enquiry and reply. Every WhatsApp, Instagram, Google and website lead lands
in one pipeline, with personalised WhatsApp reply templates, follow-up reminders
and a conversion dashboard.

**Live demo:** https://clinic-lead-crm-nextjs.vercel.app/

> **Demo honesty note:** all leads are fictional demo data, clearly labelled in
> the UI. No real patient information. The backend is real (Next.js API routes,
> tested below) with an in-memory seeded store; a PostgreSQL/Prisma schema is
> included for durable storage. WhatsApp click-to-chat works today; server-side
> sending needs your own Meta credentials (see WhatsApp section).

## Screenshots

![Landing](https://clinic-lead-crm-nextjs.vercel.app/screenshots/home.png)
![Dashboard](https://clinic-lead-crm-nextjs.vercel.app/screenshots/dashboard.png)
![Leads](https://clinic-lead-crm-nextjs.vercel.app/screenshots/leads.png)
![WhatsApp templates](https://clinic-lead-crm-nextjs.vercel.app/screenshots/templates.png)
![Reminders](https://clinic-lead-crm-nextjs.vercel.app/screenshots/reminders.png)

## Features

- **Dashboard** — KPI cards with sparklines, conversion area chart, pipeline
  donut, funnel, follow-ups due
- **Leads** — searchable, status-filterable table, detail panel with timeline,
  add/edit lead, synced to the backend API (localStorage fallback offline)
- **WhatsApp templates** — first reply, price, reminder, follow-up;
  personalised per lead (`{name}`, `{treatment}`, `{clinic}`), copy button and
  **Open in WhatsApp** (`wa.me` deep link with the message prefilled)
- **Reminders** — overdue / due today / next 7 days timeline, snooze
- **Backend API** (below) with validation and proper error codes
- **48 Vitest tests** — domain logic, validation, WhatsApp helpers and every
  API route

## Backend API

| Endpoint | What it does |
|---|---|
| `GET /api/health` | Service status, lead count, WhatsApp configured? |
| `GET /api/leads?q=&status=` | List/search/filter leads |
| `POST /api/leads` | Create lead (validated, `201` / `400` with errors) |
| `GET /api/leads/[id]` | One lead (`404` if unknown) |
| `PATCH /api/leads/[id]` | Update status/follow-up/etc. (validated) |
| `GET /api/templates` | The 4 message templates |
| `POST /api/templates/render` | Personalise a template for a lead + `wa.me` link |
| `GET /api/reminders?withinDays=7` | Overdue/due follow-ups |
| `GET /api/stats` | Totals, conversion rate, pipeline value, by status/source |
| `POST /api/whatsapp/send` | Send via WhatsApp Cloud API (see below) |
| `GET/POST /api/whatsapp/webhook` | Meta verification handshake + inbound messages auto-create leads |

Storage today: `lib/server/store.ts` — an in-memory store seeded with demo
leads, shared by all routes (create a lead and `/api/stats` reflects it). It
resets on restart/redeploy. For durable data, swap that one module for
Prisma + Neon using `prisma/schema.prisma` and `DATABASE_URL` — routes and UI
do not change.

## WhatsApp

**Works now, no keys:** every template has an *Open in WhatsApp* button
(`https://wa.me/<number>?text=<prefilled message>`). You tap send in WhatsApp.

**Server-side sending (optional):** `POST /api/whatsapp/send` calls the
WhatsApp Business Cloud API when these env vars are set; without them it
returns `501 not-configured` plus a `wa.me` fallback link — it never pretends
a message was sent. To enable, you need from Meta:

1. A Meta for Developers app with the **WhatsApp** product added
   (developers.facebook.com), linked to a WhatsApp Business Account.
2. A business phone number registered in WhatsApp Manager →
   copy its **Phone Number ID** → `WHATSAPP_PHONE_NUMBER_ID`.
3. A permanent **access token** (System User token with
   `whatsapp_business_messaging` permission) → `WHATSAPP_TOKEN`.
4. Choose any long random string → `WHATSAPP_WEBHOOK_VERIFY_TOKEN`, and in
   Meta's webhook config set callback URL
   `https://<your-domain>/api/whatsapp/webhook` with the same verify token,
   subscribed to `messages`. Inbound messages then auto-create leads.
5. Note Meta's rules: free-form text only works inside the 24-hour
   customer-service window after the patient messages you; outside it you
   must use an approved template message. Business verification may be
   required to message real patients at scale.

## Tech stack

- Next.js 15 (App Router, API route handlers) + React 19
- TypeScript (strict mode), Tailwind CSS 4
- Vitest — 53 tests (`npm test`)
- Prisma schema for PostgreSQL / Neon (optional)

## Run locally

```bash
npm install
npm test          # 53 tests
npm run typecheck
npm run dev       # http://localhost:3000
npm run build && npm run start
```

No environment variables are needed for the demo. See `.env.example` for the
optional database/WhatsApp variables.

## Architecture

```
app/                 Pages: /, /dashboard, /leads, /templates, /reminders
app/api/             Route handlers: health, leads, templates, reminders,
                     stats, whatsapp/send, whatsapp/webhook (+ api.test.ts)
components/          App shell (sidebar/topbar), UI primitives, SVG icons
lib/types.ts         Lead / LeadStatus / LeadSource / MessageTemplate
lib/leads.ts         Pure domain logic + labelled demo seed + templates
lib/validation.ts    Request validation for create/patch
lib/whatsapp.ts      wa.me links, Cloud API send, webhook payload parsing
lib/server/store.ts  Server-side lead store (swap for Prisma+Neon)
lib/useLeads.ts      Frontend hook: API-first, localStorage fallback
prisma/schema.prisma PostgreSQL schema mirroring the TypeScript types
```

## Connecting Neon / PostgreSQL (optional)

1. Create a free Neon database, copy its connection string.
2. Set `DATABASE_URL` (see `.env.example`).
3. `npm i @prisma/client && npm i -D prisma`
4. `npx prisma migrate dev --name init`
5. Re-implement the five functions in `lib/server/store.ts` with Prisma
   queries — API routes, tests' expectations and UI stay the same.

## What this project proves for employers

- Production-style **Next.js App Router** full-stack structure (pages + API)
- **Strict TypeScript** data modelling, no `any` in domain code
- **Tested business logic and API** — 53 tests incl. validation errors,
  404/501 paths, webhook handshake, mocked Cloud API send
- **Real integrations designed honestly** — wa.me today, Cloud API behind env
  vars with a not-configured path instead of fake success
- **Product thinking** — built around a real clinic workflow (after-hours
  leads, WhatsApp-first replies, follow-up discipline)

## Roadmap

- [x] Backend API routes + tests
- [x] WhatsApp wa.me links, Cloud API send + webhook (env-gated)
- [ ] Durable database via Neon + Prisma (schema ready)
- [ ] Auth (clinic staff logins, role-based access)
- [ ] Appointment calendar and no-show tracking
- [ ] Multi-clinic support

## Author

Sajjanam Nityanandh — Full Stack / Front-End Developer (React, Node.js, TypeScript)
- GitHub: https://github.com/NithinSajjanam
- Portfolio: https://portfolio-woad-two-53.vercel.app/


## Design system

Indigo + Violet palette (single accent token `--accent` in `app/globals.css`):
deep indigo `#312e81` (sidebar), primary indigo `#4f46e5` (accent), violet
`#7c3aed` (gradients/hover), light tint `#eef2ff`, cool lavender-grey paper
`#f4f4f8`. Semantic colours are kept only where they mean something: success
green (converted/live/copied), amber (appointment/due), red (overdue), and
WhatsApp green for WhatsApp actions/bubble. Main text pairs meet WCAG AA
(muted ink on paper 8.14:1, white on accent 6.29:1, white on deep indigo
11.42:1).

## Design credits

UI patterns were inspired by community components on [21st.dev](https://21st.dev/community/components)
— notably Halden CRM Dashboard (pipeline board), Animated Bento Features (spotlight bento),
Liquid Glass Expandable Sidebar (glass sidebar cards), Agency Hero / shadcn patterns
(command palette ⌘K, marquee, count-up KPIs). All code here is an original in-house
implementation in this project's design system; no component source was copied.

The dashboard's realtime overview (`components/ui/kestrel-clinic-dashboard.tsx`) adapts the
design system of **Kestrel — Marketing Analytics Dashboard by @codeandchill**, a free piece on
21st.dev (https://21st.dev/@codeandchill/components/kestrel-marketing-dashboard): KPI strip,
trends explorer, leads inbox, source rail, light/dark theme. It is reimplemented for clinic
data (enquiries, replies, bookings, pipeline ₹) — no marketing metrics, and every number is
computed from lead records. Per the shadcn structure that component expects, reusable UI
primitives live in `components/ui/` (Tailwind CSS + TypeScript already configured; animation
via `motion`, icons via `lucide-react`).
