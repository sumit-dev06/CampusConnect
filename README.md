# CampusConnect — NIT Hamirpur

**Your campus, connected.** A student-only platform for NIT Hamirpur where students can communicate freely, share unused items, report lost & found, and look up exam results.

## Why this rebuild?

The old version (2025) was built on Firebase and was a simple marketplace. This 2026 rebuild:

- **Moved from Firebase → Supabase** (Postgres, RLS security, Google OAuth, file storage).
- **Runs on Next.js App Router** (server components, faster loads, SEO-friendly, crawler-friendly).
- **Adds a social feed ("Connect")** so students can talk freely, not just buy/sell.
- **Adds a Results section** that scrapes NIT Hamirpur's publicly published exam results — **public, no login**, and pre-populated for ~6,400 students (2020–25).
- **Adds a College corner** — announcements, syllabus, timetables and exam schedules cached from nith.ac.in, PDFs mirrored so they work even when the college site is down.
- **Adds image upload** to marketplace listings (click a photo, post it).

## What's inside

| Section | What it does |
|---|---|
| **Results** | Public NITH results lookup by roll number (cached for the whole campus) |
| **College corner** | Announcements, academic notices, exam schedules, syllabus PDFs, timetables — mirrored from nith.ac.in |
| **Connect** | Free-form posts, likes, comments — campus-wide communication |
| **Marketplace** | Give & take / sell items (lab coats, mechanical dress, coolers, cycles...). Upload photos. Price `₹0` = free |
| **Lost & Found** | Report lost items or announce found ones; contact the poster |
| **Dashboard** | Single shell with sidebar navigation between all sections |

## Login

Google-only (Supabase Auth). Your first login asks for roll number + hostel, then drops you into the dashboard. Everything is restricted to NITH students via Google OAuth + profile verification.

## Design system

The UI follows a documented design system: "evolved glass" (light, frosted surfaces, one accent color, disciplined typography). See `AGENTS.md` → "Design system" for tokens, fonts, and rules. Key points:

- Fonts: **Space Grotesk** (display/headings) + **Inter** (body/UI) via `next/font/google`.
- One accent color (indigo `#4f46e5`) plus semantic status colors (emerald = free/sold/resolved, rose = lost, teal = found, grade colors in Results).
- Real icons from `lucide-react` (no emoji-as-icons), no gradients, no decorative glows.
- Shared primitives in `src/app/globals.css`: `.btn` + variants, `.card`, `.card-hover`, `.input`, `.field-label`, `.chip`, `.section-eyebrow`.

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm run lint     # eslint
```

### Setup checklist (one-time)

1. Copy Supabase keys into `.env` (see `AGENTS.md`).
2. Run `supabase/schema.sql` in Supabase SQL editor (creates tables + RLS + storage).
3. Enable Google provider in Supabase → Authentication → Providers.
4. Set Site URL / redirect URL: `http://localhost:3000` and `http://localhost:3000/auth/callback`.

### Fill the data

```bash
npm run scrape:all      # all NITH results 2020–25 → results table (~6,400 rows)
```

Resume-aware and safe to re-run any time (already-scraped rolls are skipped). The Results UI never scrapes on demand — rolls missing from the table show "Result not available on the college website for this roll number."

## Docs

- `AGENTS.md` — technical overview for AI agents / future devs
- `PROGRESS.md` — what's done, what's next
