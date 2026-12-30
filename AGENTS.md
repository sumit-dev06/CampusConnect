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
- Optional scraper tweaks: `MAX_ROLL` (per-branch roll ceiling, default 250), `DELAY_MS` (politeness delay, default 200), `CONCURRENCY` (parallel requests, default 2; update mode default 4), `STOP_AFTER` (consecutive misses before ending a branch, default 15).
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
- `src/components/ResultInsights.tsx` — result breakdown panel: Latest/Best SGPI, live batch rank, clickable SGPI-by-semester bars linked to the semester accordions.
- `src/components/StoneStormNotice.tsx` — once-per-session Google Play promo notice rendered in the root layout.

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
    icon.svg            # Favicon (ink tile + accent dot, matches Logo)
    sitemap.ts          # sitemap.xml (SEO; includes recent result rolls from the DB)
    robots.ts           # robots.txt (SEO)
    api/
      results/scrape/route.ts  # Scraper endpoint (per-IP rate limited; unused by the UI)
  components/
    # UI: DashboardShell, Logo, Background, Hero, TiltCard, Reveal, MotionProvider,
    #     Feed, Marketplace, LostFound, Results, RollDecoder, GmailLink
  lib/
    supabase/client.ts  # Browser Supabase client (createBrowserClient)
    supabase/server.ts  # Server/client helpers (createServerClient + cookies)
    supabase/middleware.ts # Session refresh helper
    results-scraper.ts  # Shared NITH results portal scraper (fetch + HTML parse)
scripts/
  scrape-all.ts         # Bulk results scraper + fast active-batch update (npm run scrape:all / scrape:update)
  check-results.ts      # Supabase row counts + portal section availability (npm run results:check)
  RESULTS-UPDATE.md     # Runbook for semester result update day
  add-results-cg.sql    # Live-DB migration: adds generated `results.cg` column (paste into SQL editor)
supabase/
  schema.sql            # Full database schema (run in Supabase SQL editor)
```

## Results scraping (NITH portal)

The official portal `results.nith.ac.in` is a **per-roll-number lookup** (POST form, no bulk export). We:
1. `discoverSections()` — fetch the portal homepage, parse the `scheme{YY}` / `dualdegree{YY}` / `mtech{YY}` / `mba{YY}` sections.
2. Enumerate every roll `YY+BRANCH+NNN` (branches: BEC, DEC, BCS, DCS, BME, BCE, BEE, BMA, BMS, BAR, BPH, BCH) for years 20–26, rolls 001–250 (configurable via `MAX_ROLL`).
3. For each roll: use a cached section CSRF token (fetched once per section, 10-minute TTL) → POST the roll number → parse the HTML result page into semesters + subjects + grades + SGPI/CGPI (`parseResult` in `lib/results-scraper.ts`).
4. Upsert into the `results` table (`roll_no` unique). Resume-aware: already-scraped rolls are skipped. **No father's name is extracted** (privacy); UI shows per-semester CG (CGPI) as the primary grade metric, SGPI secondary, plus overall CG from the last semester.
5. **RD (Roll Direct)** (`RollDecoder.tsx`, below the result card in the Results UI): auto-traces the current result's roll across years of study — B.Tech (`B*` codes) runs 4 years (`26/25/24/23` prefixes), Dual Degree (`DEC`/`DCS`) runs 5 (`26/25/24/23/22`) — and shows each year row with that student's name (looked up in `results`). Tapping a row loads that person's result into a **new card stacked directly below the RD rows** (the original result stays untouched; duplicates are skipped; a fetch placeholder + error row live beside the RD section). The RD box's own input still works for arbitrary traces.
6. **Target CG calculator** (in each result card): type a target overall CG, and it computes the SGPI needed in the next semester (`required = target × (sems+1) − ΣSGPI`), with a not-achievable guard (max reachable with a perfect 10) and an already-achieved message.
7. **Gmail quick-mail** (`GmailLink.tsx`): every shown person (result card header, RD year rows) has a small mail icon that opens mail compose with `<roll>@nith.ac.in` prefilled as the recipient — native `mailto:` on mobile (opens the phone's mail app directly to compose with recipient filled and empty body), web compose in a new tab on desktop. Email is derived from the roll number only (no stored PII). Not shown in the leaderboard (rows stay clean navigation).
8. **Per-branch leaderboard** (batch + branch filters, no "All" options, batch options 2022–2026): each combination (e.g. 2026 + CSE) loads in a single fetch — `roll_no, student_name, cg` where `roll_no ilike '26BCS%'`, ordered `cg DESC NULLS LAST` (or `roll_no` when Sort is Roll No.). If the `cg` generated column is missing (PGRST204), it falls back to fetching `details` and sorting CG client-side, with a hint note. The overall "All batches / All branches (B.Tech)" leaderboard was removed (it was the paginated one).
9. **Result insights** (`ResultInsights.tsx`, main result card only): Latest SGPI, Best SGPI, live batch rank (Supabase `cg` count), and a clickable SGPI-by-semester bar chart that opens/scrolls to the matching semester accordion, with best-semester highlight and delta vs previous semester. RD stacked result cards stay compact and omit the panel + target calculator. The main card shows no source/fetched line.
10. **Scrape robustness**: cached CSRF tokens per section (10m TTL), 4s request timeout, 3 attempts, parallel retry workers, update-mode cap to known max roll per branch, and only `NF` (not `ERR`) counts toward the branch stop threshold. Branches with portal 500s / RLL-UMC pages stay in `scripts/scrape-misses.log` for later retry.

**Semester update day:** `npm run results:check` verifies Supabase + which portal sections are live; `npm run scrape:update` re-scrapes only the active batches. Update mode auto-detects the academic year (July–June): for 2026-27 it targets B.Tech 26/25/24/23 and all active dual batches 26/25/24/23/22, and skips B.Tech 20/21/22 because they have no semesters left (dual degree is 5 years, so every dual batch 26–22 is still active). It refreshes rolls not yet fetched today, so interrupting and rerunning the same day resumes. `FORCE=1` refreshes every active roll; `UPDATE_SINCE=<iso>` overrides the resume cutoff; `UPDATE_BTECH_YEARS` / `UPDATE_DUAL_YEARS` override the target batches; `ONLY_YEARS=26` narrows to one batch. Default update concurrency is 4 workers with a 120 ms gap.

**Full crawl / back papers:** `npm run scrape:all` (add `MAX_ROLL=80 DELAY_MS=300` to tweak). Flags: `ONLY_YEARS=26,25,24,23,22` restricts to year prefixes; `FORCE=1` re-scrapes rolls already in the DB (upsert updates them — use after back-paper/revaluation updates on the portal); `BTECH_GRADUATED_YEARS=` (empty) re-includes 20–22 B.Tech; `ONLY_MISSES=<file>` retries only the rolls listed in a misses file; `MISSES_FILE` overrides the log path. Unfetchable rolls are written to `scripts/scrape-misses.log` as `NF <roll>` (no result on portal) / `ERR <roll>` (request failed); rerunning with `ONLY_MISSES=scripts/scrape-misses.log` re-checks exactly those and the file shrinks to whatever is still unresolved. Full crawl defaults to 2 workers. The detailed runbook is `scripts/RESULTS-UPDATE.md`. **The Results UI never scrapes on demand**: if a roll is not in the `results` table, it shows "Result not available on the college website for this roll number." (no `POST /api/results/scrape` call). Leaderboard batch options cover 2022–2026.

**Results is public (no login).** `POST /api/results/scrape` exists but is not called by the UI (per-IP rate limit 10 req/min; kept for manual/admin use). `app/results/page.tsx` is the public, static page (session-aware nav); the dashboard sidebar shows a Results nav item with a "Public" badge that navigates to `/results` instead of a tab. RLS on `results` allows anon SELECT and upsert (policies in `supabase/schema.sql`).

B.Tech codes (`B*`) live under `scheme{YY}` sections. Dual Degree codes (`DEC`, `DCS`) live under `dualdegree{YY}` **only for years ≤ 22** (the homepage links dualdegree18–22; `dualdegree23+` returns 404). For years 23–26 the portal serves D-codes from the same `scheme{YY}` section as B.Tech (verified for 23–25: `23DCS001`/`24DCS001`/`25DCS001` resolve via scheme; 26 follows the same layout), so every newer `scheme` section is probed for BOTH B and D codes. M.Tech/MBA/MSc sections are discovered but skipped by the bulk script (no `M*`/`MB*` codes in the target list).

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
5. `middleware.ts` runs **only** on `/dashboard` and `/login` (narrow matcher; no Worker invocation on public routes) and skips the Supabase network call entirely when no `sb-*` session cookies exist. It refreshes the session cookie for logged-in users and redirects unauthenticated users away from protected routes (`/dashboard`, etc.).
6. **Sessions persist 30 days** — all three client factories (`lib/supabase/client.ts`, `server.ts`, `middleware.ts`) pass `cookieOptions: { maxAge: 30d }`; closing the browser does not log you out.
7. **Logout**: sidebar "Log out" button (below "Sell an item") + the avatar dropdown's "Log out"; both clear the session and redirect to `/login`.
8. **Session-aware public pages are static**: `/`, `/results`, `/cutoff`, `/explore`, `/privacy`, `/login` are prerendered as static HTML (fast CDN TTFB; no Worker cold start). Session awareness is client-side via `SessionNav.tsx` (nav "Dashboard"/"Sign in" button) and `Hero.tsx` (hero CTA). Dynamic pages (`/dashboard`, `/results/[roll]` fallback, auth/API routes) set `export const runtime = "edge"` per-page — the root layout does NOT set edge runtime (it would disable static generation). `/results/[roll]` renders dynamically on the edge Worker. `sitemap.ts` is build-time static (uses `@supabase/supabase-js` directly, no cookies) — it includes the 500 most recently fetched `results` rolls, so roll URLs refresh on each deploy.

## Commands

```bash
npm run dev          # local dev server (http://localhost:3000)
npm run build        # production build
npm run lint         # eslint
npm run scrape:all    # full NITH results crawl (resume-aware)
npm run scrape:update # semester update: active batches only, fast
npm run results:check # Supabase + portal section status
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
