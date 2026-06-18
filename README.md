# Mr. Dapper — Barber & Tattoo

A premium, fully-featured website for **Mr. Dapper Barber & Tattoo** — a barber,
tattoo and piercing studio. Light, dusty palette (white / grey / gold / maroon),
Roman-style display type, animated smoke, a cinematic intro, GDPR/Malta cookie
consent, smart conflict-free online booking, and a password-protected admin panel
the owner uses to manage everything.

## Highlights

- **Smart bookings with live availability.** Every service has a duration in
  minutes. The system only offers start times where the *whole* appointment fits
  inside opening hours and doesn't overlap an existing one — so two appointments
  can never clash. Bookings are confirmed inside a database transaction that
  re-checks the slot, preventing double-booking even under simultaneous requests.
  Example: a 15-minute cut at 14:00 frees the next slot at 14:15.
- **Owner-customisable.** A secure `/admin` dashboard to manage services &
  pricelists, upload work photos to the gallery, set opening hours and booking
  rules, edit shop info, view/cancel appointments, and change the admin password.
- **Premium feel.** Animated smoke background (canvas), cinematic name-reveal
  intro, scroll reveals, gold sheen, and a clean, friendly multi-step booking flow.
- **Compliant.** Malta/EU (GDPR + ePrivacy) cookie banner that sets no optional
  cookies until consent; privacy & terms pages.
- **Hardened.** Parameterised SQL, validated inputs (zod), bcrypt-hashed admin
  password, signed httpOnly session cookies, security headers + CSP, magic-byte
  file-upload validation, and brute-force backstops.

## Tech stack

Next.js 14 (App Router, TypeScript) · Tailwind CSS · Framer Motion ·
better-sqlite3 (built-in database) · jose (sessions) · bcryptjs · zod.

## Getting started

```bash
npm install

# Recommended: set the admin password and a session secret before first run
export ADMIN_PASSWORD="a-strong-password"
export SESSION_SECRET="$(openssl rand -hex 32)"

npm run dev          # http://localhost:3000
```

On first run the database self-seeds with sample services and settings, so the
site is immediately usable. Then:

- Public site: `http://localhost:3000`
- Admin panel: `http://localhost:3000/admin`

### Admin password

- If `ADMIN_PASSWORD` is set, that becomes the admin password.
- If it is **not** set, a strong random password is generated on first run and
  written to `data/INITIAL_ADMIN_PASSWORD.txt` (and logged once). Sign in, change
  it under **Settings → Change password**, then delete that file. There is **no**
  hardcoded default password.
- To reset the password later: `ADMIN_PASSWORD="new-pass" npm run seed`

## Production

```bash
npm run build
npm run start        # serves on PORT (default 3000)
```

Recommended environment variables in production:

| Variable         | Purpose                                                        |
| ---------------- | ------------------------------------------------------------- |
| `ADMIN_PASSWORD` | Initial admin password (only used to seed if none exists)     |
| `SESSION_SECRET` | Signing secret for admin sessions (≥16 chars; else a random one is persisted) |
| `SITE_URL`       | Canonical URL used in `sitemap.xml`                           |

Because the database is a SQLite file in `data/` and uploaded images live in
`public/uploads/`, deploy to a host with a **persistent filesystem** (a VPS or
container with a volume), not a serverless/ephemeral environment. Back up the
`data/` directory and `public/uploads/` regularly.

## Customising the studio

Everything the owner needs is in **`/admin`**:

- **Bookings** — see upcoming/all appointments, cancel or delete.
- **Services** — add/edit/remove services per category with price & duration;
  toggle visibility; reorder. Drives both the pricelist and the booking options.
- **Gallery** — upload work photos (JPG/PNG/WebP, ≤6 MB) tagged by category.
- **Settings** — shop name, tagline, about, address, contacts, socials, Google
  map embed, opening hours, and booking rules (slot step, clean-up buffer, lead
  time, how far ahead bookings open).

## Project structure

```
src/
  app/
    (site)/        Public pages: home, book, gallery, privacy, terms (+ layout w/ chrome)
    admin/         Admin dashboard, login, server actions
    api/           availability, book, admin login/logout
    layout.tsx     Fonts (Cinzel/Cormorant/Inter) + metadata
    middleware.ts  Security headers + CSP
  components/      Hero, SmokeBackground, IntroSplash, CookieConsent, BookingWizard, admin/*
  lib/             types, time helpers, zod validation
  server/          db, booking engine, content, auth, settings, uploads, ratelimit
scripts/seed.mjs   Reset the admin password from ADMIN_PASSWORD
```

## How the no-clash scheduling works

1. Each service stores `duration_min`.
2. `getAvailability(date, duration)` walks opening hours in `slotStep` increments
   and keeps a start time only if `[start, start+duration)` doesn't overlap any
   confirmed booking's `[start, end + buffer)` (buffer defaults to 0 ⇒ back-to-back
   allowed) and the appointment ends before closing. Past times and same-day
   slots inside the lead-time window are excluded.
3. On submit, `createBooking` re-runs that check inside a transaction and inserts
   only if the slot is still free — so concurrent requests can't double-book.
