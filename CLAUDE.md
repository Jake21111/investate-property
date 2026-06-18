# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A production website for **Mr. Dapper Barber & Tattoo** — a barber/tattoo/piercing
studio in Malta. It has a public marketing site, a smart conflict-free online
booking system, and a password-protected admin panel for the owner to manage
services, pricelists, gallery photos, opening hours and appointments.

## Commands

```bash
npm install            # install deps
npm run dev            # dev server at http://localhost:3000
npm run build          # production build (also type-checks + lints)
npm run start          # serve the production build (honours PORT)
npm run lint           # eslint via next
ADMIN_PASSWORD=... npm run seed   # set/reset the admin password
```

There is no test suite yet. Verify changes with `npm run build` (type-check) and
manual smoke tests against the API routes (`/api/availability`, `/api/book`).

## Tech stack

Next.js 14 (App Router, TypeScript) · Tailwind CSS · Framer Motion ·
better-sqlite3 · jose · bcryptjs · zod. Fonts via `next/font`: Cinzel (Roman
display), Cormorant Garamond (body), Inter (UI).

## Architecture

- **Data layer (`src/server/`)** — all DB access. `db.ts` owns the better-sqlite3
  connection (cached on `globalThis` for dev HMR), runs migrations and self-seeds
  sample services on first run. Repositories: `content.ts` (services + gallery),
  `booking.ts` (availability + transactional booking), `settings.ts` (key/value
  shop config JSON), `auth.ts` (bcrypt password + jose session), `uploads.ts`
  (validated image saving), `ratelimit.ts`, `guard.ts` (`requireAdmin`).
- **Booking engine** — the core feature. Services carry `duration_min`.
  `getAvailability` offers only non-overlapping start times; `createBooking`
  re-validates inside a transaction so slots can't be double-booked. A
  configurable buffer (default 0) can enforce a gap after each appointment. All
  times are computed in `Europe/Malta`.
- **Public site (`src/app/(site)/`)** — route group whose `layout.tsx` injects the
  global chrome: `SmokeBackground`, `IntroSplash`, `CookieConsent`, `Header`,
  `Footer`. Pages: home, `book`, `gallery`, `privacy`, `terms`. Pages are
  `force-dynamic` because they read the live DB.
- **Admin (`src/app/admin/`)** — `page.tsx` checks `isAuthed()`; renders
  `LoginForm` or `AdminShell`. Mutations go through **server actions** in
  `actions.ts`, each starting with `await requireAdmin()`. Managers live in
  `src/components/admin/`.
- **API (`src/app/api/`)** — `availability` + `book` (public, rate-limited, zod-
  validated) and admin `login`/`logout` (sets/clears the `md_admin` session).
- **Security (`src/middleware.ts`)** — sets CSP and security headers on all
  responses. Admin authz is enforced server-side in pages/actions, not middleware.

## Conventions

- **Server vs client:** files in `src/server/*` are server-only (some import
  `server-only`). Components needing interactivity/animation are `"use client"`.
- **Validation:** every external input is parsed with a zod schema in
  `src/lib/validation.ts` before touching the DB.
- **SQL:** always use better-sqlite3 prepared statements with bound params.
- **Money:** stored as integer cents (`price_cents`); format with `formatPrice`.
- **Time:** minutes-from-midnight integers; helpers in `src/lib/time.ts`.
- **Styling:** Tailwind with a custom palette (`bone`, `parchment`, `sand`, `ash`,
  `graphite`, `gold*`, `maroon*`) and component classes in `globals.css`
  (`.btn-*`, `.card`, `.field`, `.eyebrow`, `.gold-text`). Respects
  `prefers-reduced-motion`.
- **Persistence:** the SQLite DB and uploads are written at runtime to `data/` and
  `public/uploads/` and are gitignored. Deploy to a persistent filesystem.

## Security notes

- No hardcoded admin credential: if `ADMIN_PASSWORD` is unset, a random password
  is generated on first run and written to `data/INITIAL_ADMIN_PASSWORD.txt`.
- Admin session: signed JWT (jose) in an httpOnly, sameSite=lax, secure-in-prod
  cookie; secret from `SESSION_SECRET` or a persisted random value.
- Uploads are validated by MIME + magic bytes + size, stored under random names;
  deletes are constrained to `public/uploads/`.
- Login has a per-IP limit plus a global failed-attempt backstop (the client IP
  comes from a spoofable header, so don't rely on it alone).

## Git workflow

- Active development branch for Claude Code sessions: `claude/dreamy-planck-9w2a5c`
  (update when a new branch is designated).
- Push with `git push -u origin <branch-name>`.
- Do not open pull requests unless the user explicitly asks.
