# Golf Round Coach PWA

A simple mobile-first Next.js Progressive Web App for manual golf round tracking.

## Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- Supabase Auth and Postgres
- PWA manifest and service worker

## Features

- Login and sign up
- Dashboard
- Manage saved courses and tees
- Add/edit 18 hole pars
- Start round
- Hole-by-hole entry
- Round summary
- Previous rounds
- Rule-based practice recommendations

## Supabase Setup

1. Create a Supabase project.
2. Open the Supabase SQL editor.
3. Run `supabase/schema.sql`.
4. In Supabase Auth settings, enable email/password authentication.
5. Copy `.env.local.example` to `.env.local`.
6. Fill in:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## PWA Notes

The app includes:

- `public/manifest.webmanifest`
- `public/sw.js`
- service worker registration in `components/ServiceWorkerRegister.tsx`

Supabase remains the primary source of truth. The service worker only caches app shell assets and previously visited pages.

## Database Tables

- `profiles`
- `courses`
- `course_holes`
- `rounds`
- `round_holes`

Row Level Security is enabled for every table. Users can only read and modify their own courses, rounds, and hole records.

## Version 1 Scope

Included:

- Manual scoring and tracking
- Saved course setups
- Local PWA installability
- Supabase-backed auth and storage

Not included:

- GPS
- Maps
- Strokes gained
- Cloud social features
- Subscriptions
- Apple Watch
