# AGENTS.md — CampusConnect (NIT Hamirpur)

> Read this file first. It explains the whole project so you don't need to read the entire codebase.

## What this project is

CampusConnect is a student-only platform for **NIT Hamirpur (NITH)**. It is being fully rebuilt (2026) from an old Firebase-based marketplace into a **Next.js (App Router) + Supabase** social platform.

### Core features (in priority order)
1. **Dashboard** — central app shell with sidebar navigation.
2. **Login** — Google OAuth only (Supabase Auth). First login asks for roll number + hostel (onboarding).
3. **Connect / Feed** — free communication between students (posts, likes, comments).
4. **Marketplace (Give & Take / Sell)** — students list unused items (lab coat, mechanical dress, coolers, cycles...) with **image upload** to Supabase Storage.
5. **Lost & Found** — report lost items / found items; contact poster.
6. **Results** — scrape publicly available NITH exam results into a searchable student directory.
7. **College corner** — cached copy of nith.ac.in (announcements, syllabus, timetables), mirrored at `/campus`.

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router, React 19, TypeScript, `"use client"` where needed) |
| Styling | Tailwind CSS v4 (via `@import "tailwindcss"` in `src/app/globals.css`) |
| Icons | `lucide-react` (real icons only; **emoji-as-icons is banned**) |
| Motion | `motion` (`motion/react`) — entrance/reveal/tilt/tab transitions, `MotionConfig reducedMotion="user"` |
| Fonts | `Space Grotesk` (display) + `Inter` (body) via `next/font/google` |
| Auth + DB + Storage | Supabase (`@supabase/supabase-js`, `@supabase/ssr`) |
| Scraping | Server-side fetch in Route Handlers / Server Components (no scraping lib installed yet) |

**Firebase was fully removed.** Do not import anything from `firebase/*`.

## Environment variables (`.env`, gitignored)

```env
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
```

- `NEXT_PUBLIC_*` = safe for browser. Anonymous key is public by design; security comes from **RLS (Row Level Security)** policies in Postgres.
- Optional scraper tweaks: `MAX_ROLL` (max roll number, default 100), `DELAY_MS` (politeness delay, default 200).
- Google OAuth must be configured in Supabase Dashboard → Authentication → Providers → Google, and the site URL + redirect URL added (e.g. `http://localhost:3000`, `http://localhost:3000/auth/callback`).

## Design system

> This is the visual contract. New UI must follow it. It was defined via the anti-slop ruleset (ENERGY 2 / RHYTHM 2 / MOTION 2) and is enforced in review: gradients, emoji-as-icons, glow, and decorative blobs are banned.

### Tokens (defined in `src/app/globals.css`)

| Token | Value | Purpose |
|---|---|---|
| `--color-paper` | `#fafaf9` | Page background (warm off-white) |
| `--color-ink` | `#0f172a` | Headings + primary solid buttons |
| `--color-accent` | `#4f46e5` | **Single accent**: active nav, focus rings, links, selection, small highlights |
| `--color-accent-soft` | `#eef2ff` | Accent-tinted icon tiles |
| `--font-display` | Space Grotesk | Headings / logo / big numbers |
| `--font-sans` | Inter | Body + UI text |

Semantic status colors (functional, not decorative): emerald = free/sold/resolved, rose = lost, teal = found, grade pills in Results (emerald/blue/amber/orange/red). Neutrals: slate.

### Rules

- **Icons**: `lucide-react` only, relevant to content. No emoji as icons, no text glyphs (✕ ▼ ◀ ❤️) as icons.
- **No gradients, no glow, no animated background blobs.** Background is `Background.tsx` (two static, very low-opacity radial fields; glass needs something behind it).
- **Glassmorphism dose cap**: `backdrop-blur` on at most 2 elements per view (sidebar/navbar + modal overlay). Cards are `bg-white/80` with a border, no blur.
- **Radius discipline**: `rounded-xl` (inputs/buttons), `rounded-2xl` (cards), `rounded-3xl` (large surfaces/modals), `rounded-full` only for pills/avatars. No arbitrary radii.
- **Shadows**: `shadow-sm` on cards, `shadow-lg` only for floating surfaces (modals, dropdowns, mobile sidebar). No colored shadows.
- **Motion**: entrance fade (`animate-fade-in-up`/`animate-scale-up`) for modals/dropdowns only; hover lifts via `-translate-y`. All animation auto-disabled under `prefers-reduced-motion`.
- **Copy**: no em dashes (`—`), no marketing buzzwords, no fake stats. CTAs name the real action ("Sign in with Google", "Post an item", "Save and continue").
- **Accessibility**: `:focus-visible` ring is global; dialogs are closable with Escape; icon-only buttons need `aria-label`.

### Shared primitives (`src/app/globals.css`)

`.btn` (+ `.btn-ink`, `.btn-accent`, `.btn-ghost`, `.btn-rose`, `.btn-emerald`, `.btn-teal`, `.btn-danger`), `.card`, `.card-hover`, `.input`, `.field-label`, `.chip`, `.section-eyebrow`. Use these before hand-rolling Tailwind.

### Shared components

- `src/components/Logo.tsx` — the CampusConnect wordmark (ink tile + accent dot + "CampusConnect").
- `src/components/Background.tsx` — fixed background field; rendered once in the root layout.

## Project structure

```
src/
  app/
    layout.tsx          # Root layout (fonts + Background)
    globals.css         # Tailwind v4 import + design tokens + primitives
    page.tsx            # Landing page
    login/page.tsx      # Google login + onboarding
    auth/callback/route.ts  # OAuth PKCE callback (creates session)
    dashboard/page.tsx  # Main app shell (sidebar + tabs)
    results/page.tsx    # Public results page (no login; session-aware nav)
    results/[roll]/page.tsx # Public per-roll result page (dynamic metadata + canonical)
    cutoff/page.tsx     # Public NIT Hamirpur cut-off guide (no login; session-aware nav)
    campus/page.tsx     # Public campus mirror page (no login; session-aware nav)
    icon.svg            # Favicon (ink tile + accent dot, matches Logo)
    sitemap.ts          # sitemap.xml (SEO; includes recent result rolls from the DB)
    robots.ts           # robots.txt (SEO)
    api/
      results/scrape/route.ts  # Public scraper endpoint (per-IP rate limited)
  components/
    # UI: DashboardShell, Logo, Background, Hero, TiltCard, Reveal, MotionProvider,
    #     Feed, Marketplace, LostFound, Results, CampusMirror
  lib/
    supabase/client.ts  # Browser Supabase client (createBrowserClient)
    supabase/server.ts  # Server/client helpers (createServerClient + cookies)
    supabase/middleware.ts # Session refresh helper
    results-scraper.ts  # Shared NITH results portal scraper (fetch + HTML parse)
    nith-scraper.ts     # nith.ac.in campus mirror scraper (notices + PDFs)
  proxy.ts              # Root proxy.ts (Next 16 name for middleware) — refreshes auth, protects routes
scripts/
  scrape-all.ts         # Bulk results scraper: all rolls → results table (npm run scrape:all)
  scrape-campus.ts      # Campus mirror: nith.ac.in notices + PDFs → campus_notices (npm run scrape:campus)
  add-results-cg.sql    # Live-DB migration: adds generated `results.cg` column (paste into SQL editor)
supabase/
  schema.sql            # Full database schema (run in Supabase SQL editor)
```

## Results scraping (NITH portal)

The official portal `results.nith.ac.in` is a **per-roll-number lookup** (POST form, no bulk export). We:
1. `discoverSections()` — fetch the portal homepage, parse the `scheme{YY}` / `dualdegree{YY}` / `mtech{YY}` / `mba{YY}` sections.
2. `buildCandidates()` — generate every roll `YY+BRANCH+NNN` (branches: BEC, DEC, BCS, DCS, BME, BCE, BEE, BMA, BMS, BAR, BPH, BCH) for years 20–25, rolls 001–100 (configurable via `MAX_ROLL`).
3. For each roll: GET the section page → extract CSRF tokens → POST the roll number → parse the HTML result page into semesters + subjects + grades + SGPI/CGPI (`parseResult` in `lib/results-scraper.ts`).
4. Upsert into the `results` table (`roll_no` unique). Resume-aware: already-scraped rolls are skipped. **No father's name is extracted** (privacy); UI shows per-semester CG (CGPI) as the primary grade metric, SGPI secondary, plus overall CG from the last semester.
5. **RD (Roll Direct)** (`RollDecoder.tsx`, below the result card in the Results UI): auto-traces the current result's roll across years of study — B.Tech (`B*` codes) runs 4 years (`26/25/24/23` prefixes), Dual Degree (`DEC`/`DCS`) runs 5 (`26/25/24/23/22`) — and shows each year row with that student's name (looked up in `results`). Tapping a row loads that person's result into a **new card stacked directly below the RD rows** (the original result stays untouched; duplicates are skipped; a fetch placeholder + error row live beside the RD section). The RD box's own input still works for arbitrary traces.
6. **Target CG calculator** (in each result card): type a target overall CG, and it computes the SGPI needed in the next semester (`required = target × (sems+1) − ΣSGPI`), with a not-achievable guard (max reachable with a perfect 10) and an already-achieved message.
7. **Gmail quick-mail** (`GmailLink.tsx`): every shown person (result card header, RD year rows) has a small mail icon that opens mail compose with `<roll>@nith.ac.in` prefilled as the recipient — native `mailto:` on mobile (opens the phone's mail app directly to compose with recipient filled and empty body), web compose in a new tab on desktop. Email is derived from the roll number only (no stored PII). Not shown in the leaderboard (rows stay clean navigation).
8. **Overall B.Tech leaderboard** (leaderboard filter "All batches" / "All branches (B.Tech)"): ranks every `B*` roll by CG. Server-side: `results.cg` is a **generated column** (latest-semester CGPI, `public.result_cg(details)`; see `scripts/add-results-cg.sql` — paste into the Supabase SQL editor once) so pages of 100 rows can be `ORDER BY cg DESC NULLS LAST` + `.range()` — no full-table fetch, ~10 KB/page. Infinite scroll via IntersectionObserver on the scroll container. If the column is missing (PGRST204), it falls back to roll-ordered pages of `details` with client-side CG sort and shows a hint note. Specific batch+branch combos keep the old single-fetch client-sort path.

**Run the bulk scrape:** `npm run scrape:all` (add `MAX_ROLL=80 DELAY_MS=300` to tweak). The single-roll lookup also runs on demand from the Results UI via `POST /api/results/scrape`.

**Results is public (no login).** `POST /api/results/scrape` is open to anonymous users with an in-memory per-IP rate limit (10 req/min). `app/results/page.tsx` is the public, server-rendered page (session-aware nav); the dashboard sidebar shows a Results nav item with a "Public" badge that navigates to `/results` instead of a tab. The endpoint still verifies the roll format and catches portal 404s ("Result not found"). RLS on `results` allows anon SELECT and upsert (policies in `supabase/schema.sql`).

B.Tech codes (`B*`) live under `scheme{YY}` sections; Dual Degree codes (`DEC`, `DCS`) under `dualdegree{YY}`. M.Tech/MBA/MSc sections are discovered but skipped by the bulk script (no `M*`/`MB*` codes in the target list).

## Campus mirror (nith.ac.in)

A cached replacement for the college website, so it works when nith.ac.in is down. Dedicated public page at `/campus`; the landing page links there (no embed). **New-notice popup**: `NewNoticeBanner.tsx` (client) on the landing page — when the newest `campus_notices` row is under 14 days old and hasn't been dismissed (`localStorage` "cc-last-seen-notice"), it shows a dismissible card linking to `/campus`.

- **Scraper** `src/lib/nith-scraper.ts` (`scrapeAllCampus()`): fetches nith.ac.in homepage sections (Announcements, Academics / Admissions) + `all-announcements`, `academic-notices`, `examination-schedules`, B.Tech/PG `bachelor/master-course-structure-syllabus`, and `sitePages/topic/1465` (class timetables). Parses `<a class="notranslate">` and plain links (`extractLinks`), skips nav/footer internal pages and image files, decodes entities, guesses notice dates from "Dated X Month YYYY".
- **Bulk script** `scripts/scrape-campus.ts` (`npm run scrape:campus`): runs the scraper, **mirrors PDFs** into the public `campus-docs` storage bucket (md5-named paths, 15 MB cap, retry with backoff, resume-aware via existing `file_url` rows), upserts into `campus_notices` (unique `category + source_url`, never overwrites an existing `file_url`). **Ordering**: nith.ac.in shows no notice dates, so each run assigns a `position` column (1 = top of the official listing page, per source, homepage sections excluded and deduped) after clearing stale positions; the UI sorts by `position` (nulls last), so tabs mirror the official site's row order exactly.
- **Categories**: `announcements | academic | exam | syllabus | timetable`. **RLS**: public SELECT; anon upsert (scraper pattern, same as `results`).
- **UI**: `CampusMirror.tsx` — client tab component (Announcements / Academics / Exams / Syllabus / Timetables) fed by the server page from `campus_notices`; rows link to the mirrored PDF (`file_url`) when available, else the nith.ac.in URL. Dashboard sidebar links to `/campus` with a "Public" badge.
- Re-run any time to pick up new notices; already-mirrored PDFs are skipped.

## Database schema (see `supabase/schema.sql`)

- `profiles` — one row per user (`id` = auth.users.id, `email`, `full_name`, `roll_no`, `hostel`, `phone`, `avatar_url`, `role`)
- `items` — marketplace listings (`title`, `description`, `price` (0 = free), `category`, `image_url`, `seller_id`, `status`)
- `lost_found` — lost/found reports (`type` = lost|found, `title`, `location`, `category`, `description`, `contact`, `reporter_id`, `status`)
- `posts` + `post_likes` + `comments` — social feed (planned)

Storage buckets needed: `item-images` (marketplace photos), `avatars` (optional).

**Every query from the browser must be filtered by RLS. When adding tables or policies, update `supabase/schema.sql` so future agents can re-apply.**

## Auth flow

1. `/login` → **lamp animation** (dark slate stage, indigo glow; adapted from a "lamp toggle login" concept, not used as-is): the Google sign-in card is hidden until the user clicks the lamp. Keyboard + `aria-pressed` accessible.
2. "Continue with Google" → `signInWithOAuth` with `redirectTo: /auth/callback` → `/auth/callback` (Route Handler) → `exchangeCodeForSession`, then `getUser()`.
3. First login → onboarding form on `/login?onboard=true` asking for **full name (prefilled from Google metadata), roll number, hostel, phone (optional)** — saved to `profiles` (`full_name`, `roll_no`, `hostel`, `phone`).
4. Existing users → redirect to `/dashboard`.
5. `middleware.ts` refreshes the session cookie on every request and redirects unauthenticated users away from protected routes (`/dashboard`, etc.).
6. **Sessions persist 30 days** — all three client factories (`lib/supabase/client.ts`, `server.ts`, `middleware.ts`) pass `cookieOptions: { maxAge: 30d }`; closing the browser does not log you out.
7. **Logout**: sidebar "Log out" button (below "Sell an item") + the avatar dropdown's "Log out"; both clear the session and redirect to `/login`.
8. **Session-aware public pages are static**: `/`, `/results`, `/cutoff`, `/explore`, `/privacy`, `/login` are prerendered as static HTML (fast CDN TTFB; no Worker cold start). Session awareness is client-side via `SessionNav.tsx` (nav "Dashboard"/"Sign in" button) and `Hero.tsx` (hero CTA). Dynamic pages (`/dashboard`, `/campus`, `/results/[roll]`, auth/API routes) set `export const runtime = "edge"` per-page — the root layout does NOT set edge runtime (it would disable static generation). `/campus` stays dynamic because its notice list comes from Supabase; `NewNoticeBanner.tsx` fetches the latest notice client-side. `sitemap.ts` is build-time static (uses `@supabase/supabase-js` directly, no cookies) — it includes the 500 most recently fetched `results` rolls, so roll URLs refresh on each deploy.

## Commands

```bash
npm run dev          # local dev server (http://localhost:3000)
npm run build        # production build
npm run lint         # eslint
npm run scrape:all   # bulk NITH results scrape (all rolls → results table)
npm run scrape:campus # campus mirror: nith.ac.in notices + PDFs → campus_notices
```

## Design motion layer

- **`motion`** (`motion/react`) is the only animation library. `MotionProvider` (in root layout) sets `reducedMotion="user"`, so every animation auto-disables under `prefers-reduced-motion`.
- **`Hero.tsx`** — landing hero entrance (stagger + accent underline draw). **`Reveal.tsx`** — whileInView fade-up wrapper. **`TiltCard.tsx`** — 3D tilt card (motion values + springs, transform/opacity only). Dashboard tab switches use `AnimatePresence`.
- Only animate `transform` and `opacity`; keep micro-interaction durations in the 100–250 ms band.

## Conventions

- Server Components by default; add `"use client"` only for interactivity.
- Supabase browser calls only via `@/lib/supabase/client`.
- Server-only calls (scraping, auth callback) via `@/lib/supabase/server`.
- Tailwind utility classes inline; use the primitives in `globals.css` (`.btn*`, `.card`, `.input`, ...) before hand-rolling. Follow the Design system section above.
- No comments in code unless asked.
- **CRITICAL SEO RULE**: Do not delete or modify the Google Search Console verification meta tag (`google-site-verification`) in `src/app/layout.tsx`. Do not make any changes that could negatively harm search ranking or SEO without explicit user approval.
- Keep this file, `README.md`, and `PROGRESS.md` in sync with reality after each major change.
