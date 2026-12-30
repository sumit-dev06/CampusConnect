# PROGRESS.md — CampusConnect Rebuild (2026)

> Track what's done, what's in progress, and what's next. Update after every major change.

## Phase 0 — Foundation ✅

- [x] Removed Firebase (uninstalled, `src/lib/firebase.ts` deleted)
- [x] Installed `@supabase/supabase-js`, `@supabase/ssr`, `tsx`, `pdf-parse`
- [x] `AGENTS.md`, `README.md`, `PROGRESS.md` written
- [x] `.env` scaffolded with `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_ANON_KEY` (**values still pending — user must paste them**)
- [x] `src/lib/supabase/client.ts` — browser client
- [x] `src/lib/supabase/server.ts` — server client + cookie helpers
- [x] `src/lib/supabase/middleware.ts` — session refresh helper
- [x] `src/proxy.ts` — Next 16 middleware (auth refresh + route protection)
- [x] `supabase/schema.sql` — profiles, items, lost_found, posts, post_likes, comments, results + RLS + storage buckets
- [x] Deleted old Firebase pages (`verify`, `my-items`, `sell`, old `LostFound`)

## Phase 1 — Auth ✅

- [x] `/login` — Google OAuth (PKCE via `/auth/callback` route handler)
- [x] First-login onboarding: roll no + hostel → `profiles` update
- [x] Session handling + redirect rules (proxy redirects to `/login`, logged-in users away from `/login`)

## Phase 2 — Dashboard shell ✅

- [x] Sidebar (Connect / Marketplace / Lost & Found / Results)
- [x] Header + user avatar + profile dropdown + logout
- [x] Mobile responsive sidebar (hamburger + overlay)

## Phase 3 — Features ✅ (code) / ⏳ (needs Supabase creds + SQL applied)

- [x] **Connect** — `Feed.tsx`: posts + likes + comments (`posts`, `post_likes`, `comments` tables)
- [x] **Marketplace** — `Marketplace.tsx`: item cards, search, category filter, detail modal, **photo upload** → `item-images` bucket, free/sale pricing
- [x] **Lost & Found** — `LostFound.tsx`: lost/found tabs, category picker, contact-by-email, mark resolved
- [x] **Results** — `api/results/scrape` + `Results.tsx`: live POST lookup on `results.nith.ac.in` (CSRF + roll number), parse semesters/subjects/grades/SGPI/CGPI, cached in `results` table
- [x] **Bulk scraper** — `scripts/scrape-all.ts` (`npm run scrape:all`): enumerates all NITH rolls 2020–25 (12 branch codes, 001–100), polite delay, resume-aware, upserts to `results`
- [x] Parser verified against real NITH HTML (25BEC102 → 2 semesters, 19 subjects, SGPI/CGPI correct)

## Phase 4 — Landing page ✅

- [x] Redesigned landing page (server component, SEO-friendly): Connect/Marketplace/Lost&Found/Results, how-it-works, safety, CTA

## Phase 6 — Design system overhaul (anti-slop) ✅

- [x] `lucide-react` installed; **all emoji-as-icons and text-glyph icons replaced** (❤️💬✕▼📦🔍 etc. → lucide)
- [x] **All indigo→fuchsia gradients removed** (buttons, logo tile, blobs, text) — solid ink buttons + single indigo accent only
- [x] Animated background blobs removed; single static `Background.tsx` component (rendered once in root layout)
- [x] New `Logo.tsx` (ink tile + accent dot), used in landing nav, login, and dashboard sidebar
- [x] Design tokens in `globals.css`: paper/ink/accent/accent-soft, Space Grotesk (display) + Inter (body)
- [x] Shared primitives: `.btn` + variants (ink/accent/ghost/rose/emerald/teal/danger), `.card`, `.card-hover`, `.input`, `.field-label`, `.chip`, `.section-eyebrow`
- [x] Radius discipline (xl/2xl/3xl only), shadow discipline (sm cards / lg floating), global `:focus-visible` ring, `prefers-reduced-motion` guard
- [x] Landing redesigned: no 3-step "How it works", no em-dashes, real hostel chips as identity motif, bento feature grid with real content examples
- [x] Login + onboarding redesigned (no emoji, no gradients, specific CTAs: "Continue with Google", "Save and continue")
- [x] Dashboard shell redesigned (lucide nav icons, active-state pill, Escape closes sidebar/menu)
- [x] Marketplace, Lost & Found, Results restyled: solid ink buttons, semantic status colors (emerald/rose/teal), Escape-closable dialogs with `role="dialog"`, empty states
- [x] `npm run lint` — 0 errors; `npm run build` — passes; dev smoke test: `/` 200, `/login` 200, 0 gradients on landing HTML
- [ ] Browser check pending: walk through dashboard tabs with a live session

## Phase 5 — Polish ⏳

- [x] **BUGFIX: post-login blank page / redirect loop.** `proxy.ts` bounced logged-in users off `/login` while `/dashboard` bounced users without `roll_no` back to `/login?onboard=true` → infinite redirect. Fixed in `lib/supabase/middleware.ts` (exempts `?onboard=true`) + `app/login/page.tsx` (only redirects to `/dashboard` when `profiles.roll_no` exists).
- [x] **Results are now public.** `api/results/scrape` no longer requires auth (in-memory per-IP rate limit, 10 req/min). New public page `app/results/page.tsx` (server-rendered, session-aware nav). DashboardShell Results nav item → `/results`; landing Results card links there. Verified: anon `POST /api/results/scrape` returns data, `/results` 200.
- [x] **Dedicated `/campus` route** — public college corner page (session-aware nav, JSON-LD), added to sitemap; dashboard sidebar now has a College corner nav item (`/campus`) with "Public" badge, so the dashboard only carries info entries that link to the public routes.
- [x] **Privacy + CG-first results** — father's name is no longer extracted (parser, bulk script and API upserts drop it; old rows keep legacy data, UI no longer shows it). Results UI now shows CGPI as the primary metric: per-semester "CG" chip (accent) with SGPI secondary, plus an "Overall CG" stat (last semester's CGPI) in the result header.
- [x] **RD (Roll Direct) section** — new `RollDecoder.tsx` in the Results UI: enter a roll (e.g. 26BEC100) and it maps every year of study (B.Tech 4 years: 26/25/24/23; Dual Degree DEC/DCS 5 years: 26/25/24/23/22), looks each year's roll up in `results` and shows that student's name; tapping a row opens their result. Prefills from the last searched roll.
- [x] **Target CG calculator** — in every result card: enter target overall CG, get the required SGPI for the next semester (weighted-average formula, e.g. target 8.5 after 8.3 + 8.7 → 8.5 needed), plus "not achievable" (max reachable with a 10) and "already achieved" states.
- [x] `npm run lint` — 0 errors (10 img warnings, fine for user-uploaded photos)
- [x] `npm run build` — passes (Next 16, proxy convention)
- [x] Credentials added to `.env` (publishable key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`; secret kept server-only)
- [x] Schema applied directly via psql pooler (`aws-0-ap-southeast-1.pooler.supabase.com`) — all tables verified via API
- [x] Bulk scraper tested: 198 rolls in test run → 196 saved, resume-skip confirmed; **192 results already in DB** (2020 batch, rolls 001–003 across all branches)
- [x] Dev server smoke test: landing 200, login 200, dashboard 307→login (auth protection works)
- [x] Enable Google provider in Supabase dashboard (user action — done)
- [x] **Redirect URLs registered in Supabase** (incl. `http://**` wildcard) — verified with real Google login on localhost + LAN IP
- [x] Full browser test: Google login → onboarding → dashboard → each section — **passes end-to-end** (user confirmed)
- [x] **Full dataset scrape running** (6,410 pending rolls, ~1h, log at `/tmp/scrape-all.log`) — done when count ≈ 6,600 minus legitimately-empty rolls
- [x] **FULL RESULTS DATASET DONE** — first pass (rolls 001–100) saved **4,623 students** across all B.Tech branches 2020–25 + dual degree 20–22 (portal exposes no dualdegree sections for 23–25).
- [x] **Roll numbers go past 100** — user reported real rolls exceed 100 (25BEC101 exists). `scrape-all.ts` upgraded: per-branch dynamic probing up to roll 250 with **early stop after 15 consecutive misses** (`MAX_ROLL` ceiling + `STOP_AFTER` env vars). Extension run in progress (found 25BME up to 136 already).
- [x] **Junk-row fix**: portal error pages ("Your result may be RL/RLL/UMC") could parse as fake roll numbers (`cc`, `yo`). `scrapeRoll` now validates the parsed roll against `^\d{2}[A-Z]{2,3}\d{1,4}$` and returns empty (treated as not-found) otherwise; junk rows deleted from DB. Note: the old "saved: 6385" counter was inflated by conflict-updates (throttled portal served cached pages); the table is the source of truth.

## Phase 7 — Motion polish + public results + campus mirror ✅

- [x] `framer-motion` → replaced by official **`motion`** package (`motion/react` imports). Global `MotionProvider` (`MotionConfig reducedMotion="user"`) in root layout — all animation auto-disables under `prefers-reduced-motion`.
- [x] New motion components: `Hero.tsx` (staggered entrance, accent underline draw, chip cascade), `TiltCard.tsx` (3D tilt via motion values + springs, GPU-only), `Reveal.tsx` (whileInView scroll reveals).
- [x] Landing rebuilt: animated hero, bento cards wrapped in TiltCard, section reveals, new **Results section** (public widget embedded on homepage) + new **Campus mirror section**.
- [x] Dashboard tab switches now animate via `AnimatePresence` (fade/slide, 200ms).
- [x] **Results public**: `api/results/scrape` open (per-IP rate limit 10/min), public `/results` page (session-aware nav), dashboard Results nav item navigates there.
- [x] **Campus corner** (`src/lib/nith-scraper.ts` + `scripts/scrape-campus.ts`, `npm run scrape:campus`): scrapes nith.ac.in (homepage sections + all-announcements + academic-notices + examination-schedules + B.Tech/PG syllabus + class timetables), parses `<a class="notranslate">` + plain links, mirrors PDFs into `campus-docs` storage bucket, upserts into `campus_notices` (unique per category+source_url). Retry + backoff on PDF fetch; resume-aware for mirrors.
- [x] **Schema**: `campus_notices` table + `campus-docs` public bucket + select/insert/update storage policies applied to live DB (via psql pooler).
- [x] **SEO**: landing + results pages have full metadata + OpenGraph/Twitter + JSON-LD (WebSite / WebApplication); `sitemap.ts` + `robots.ts` live (build on `NEXT_PUBLIC_SITE_URL` for production).
- [x] `npm run lint` — 0 errors; `npm run build` — passes; smoke test: `/` 200 (results widget + campus mirror + JSON-LD present), `/results` 200, `/login` 200, `/sitemap.xml` 200, `/robots.txt` 200, anon scrape API returns real data.
- [x] **Campus corner populated** — `npm run scrape:campus` done: **281 notices** (announcements 16, academic 199, syllabus 81, timetable 2) + **272 PDFs mirrored** into `campus-docs` (9 non-PDF links stay on nith.ac.in). Exam datesheets live in the homepage Academics section (the exam page itself just redirects there), so `exam` category is empty by design.
- [x] **Official order fix**: nith.ac.in pages show no dates, so `position` column added to `campus_notices`; `scrape-campus` now walks each listing page and assigns `position` (resets stale positions each run, homepage sections deduped/skipped), UI sorts by `position` (nulls last) — tabs now match the official site row-for-row (verified: announcements + academic first rows identical). Re-scrape applied live: 279 notices positioned, 0 errors.
- [x] **Full results scrape done**: `npm run scrape:all` (extended run) finished — **696 more results saved, 0 errors** (total ≈ 5,319 rows).

## Phase 8 — Landing clean-up + official order ✅

- [x] **Hero decluttered**: floating sample cards (25BEC102 · 8.62 CG, "Found: cycle keys", "24 new notices") and the "All 10 hostels" chips removed — only the campus illustration remains.
- [x] **Marquee ticker removed** (component + `.marquee`/`marquee-track` CSS + keyframes deleted).
- [x] **Cycles removed everywhere**: `CampusScene` cycle redrawn as a books-and-shelf motif, `MarketIllo` cycle replaced with a box + price tag, "Cycle" marketplace category → "Stationery", placeholder + landing copy updated.
- [x] **RD/CG mentions stripped from landing**: results paragraph + RD Roll Direct and Target CG calculator bullets replaced with real claims (cached, no login). RD chips in the result-card header removed (RollDecoder section below kept).
- [x] **Landing nav links to pages**: nav "Results" → `/results`, "College corner" → `/campus` (was in-page anchors); college-corner card links updated too.
- [x] **New-notice popup**: `NewNoticeBanner.tsx` (client, fixed bottom-right) on the landing page — shows the newest `campus_notices` row when under 14 days old and not dismissed (`localStorage` "cc-last-seen-notice"); dismissible, links to `/campus`. Verified: top 3 notices are from today so it fires.
- [x] Lint 0 errors (React Compiler rules: lazy `useState` init + async effect for `RollDecoder` prefill, `RollDecoder` remounts via `key` per result, banner state reads moved into async effect), build passes, all routes 200.

## Phase 9 — Session persistence + logged-in polish ✅

- [x] **Sessions persist 30 days**: `cookieOptions: { maxAge: 30d }` on all three Supabase client factories (browser, server, middleware) — closing the browser no longer logs the user out.
- [x] **Session-aware landing page**: server component calls `getUser()`; nav + bottom CTA show "Dashboard" / "Open the dashboard" for signed-in users instead of "Sign in". `/results` and `/campus` already followed this pattern.
- [x] **Dashboard Home item**: sidebar NAV gains `{ id: "home", icon: Home, label: "Home", href: "/" }` so logged-in users can always get back to the landing page (no "Public" badge on it).
- [x] **CornerIllo redrawn**: the megaphone+papers sketch replaced with a laptop showing a notice list + download badge (cached copies), a calendar and a pinned paper. Used on the landing campus-mirror section, the bento card and the `/campus` header.
- [x] **Sketches in the logged-in app**: dashboard welcome banner (`CampusScene`, roll + hostel from profile, hidden on mobile) above the tabs; Connect/Marketplace/LostFound empty states now show `ConnectIllo` / `MarketIllo` / `LostFoundIllo` illustrations instead of plain icon tiles.
- [x] Build + lint pass (0 errors), all routes 200 (`/dashboard` 307 → `/login` for anonymous as expected).

## Phase 10 — Lamp login + details onboarding + visible logout ✅

- [x] **Lamp login animation** (from user's `login_animation.zip`, adapted, not copied): two-column card with a dark slate-900 stage (dot-grid, indigo glow via blur + box-shadow) holding a clickable lamp; the lamp lights up and reveals the Google sign-in card (motion fade/rise, `aria-pressed` + keyboard accessible). Onboarding mode pre-lights the lamp.
- [x] **Onboarding now collects**: full name (prefilled from Google metadata, editable), roll number, hostel, phone (optional) — saved to `profiles`; `phone` column added to `supabase/schema.sql` + applied live via psql.
- [x] **Logout made visible**: sidebar gets a "Log out" button below "Sell an item" (avatar dropdown keeps its own).
- [x] Build + lint pass (0 errors), `/login` 200.
- [x] **Headless browser test (Playwright, chromium headless shell)**: lamp starts off with form hidden → hint "Click the lamp to begin" → click lights the lamp ("Access granted") and reveals the clickable Google button → clicking it redirects to `accounts.google.com` (Supabase OAuth config OK). Onboarding (`?onboard=true`, no session): form renders immediately, all 4 fields + required roll present, empty roll blocks submit, no JS errors. 13/13 checks pass. Remaining: real Google sign-in round trip (needs your account).
- [ ] Consider: pagination/infinite scroll for Feed, real-time subscriptions (realtime channels)

## Phase 11 — Tech Corner e2e pass + notification bugfix ⏳

- [x] **Tech Corner feature built**: `TechCorner.tsx` (feed + detail + weekly prompt pinned post), `TechPostComposer.tsx` (3 types: discussion/build/collab, markdown body, up to 5 tags, text-only by design), `NotificationsBell.tsx` (bell + unread badge + collab-match notifications), markdown rendering with `react-markdown` + code blocks + external links, upvotes (`post_votes`), threaded comments, profile username + socials, collab request tagging → notifies students who upvoted/commented on posts sharing a tag (via `notify_collab_matches` RPC). Schema in `supabase/schema.sql` (tech_posts, tech_comments, post_votes, notifications).
- [x] **e2e test harness** (`cc-e2e.mjs`, Playwright + injected session cookies for two test users dev@campus.test / peer@campus.test): dashboard load, weekly prompt auto-created, no photo upload in composer, type selector + markdown + tags submit → detail view, username/branch/year shown, code block + external link render, upvote, comment, profile rename + socials + username save, taken-username flag, collab post tagged DSA, notification badge + open collab post from bell. **12/13 steps pass**.
- [x] **Bug fixed (test-found)**: `notify_collab_matches` referenced `c.user_id` but `tech_comments` uses `author_id` → RPC always errored (42703), collab notifications never created. Fixed in `supabase/schema.sql` AND applied live to the Supabase DB via psql pooler (`scripts/fix-notify-collab.sql`). Verified via API: RPC returns 1, the recipient sees "New collab request: DSA group for GSoC prep" (RLS-correct, only the matched user can read it).
- [x] **e2e 13/13 green** — full `node cc-e2e.mjs` run passes every step including the bell badge + notification open flow.
- [x] **Email gate confirmed unrestricted**: `ALLOWED_EMAIL_DOMAINS` in `.env` is empty (any Google email can sign in).
- [x] Cleanup: temporary probe scripts removed; `scripts/fix-notify-collab.sql` kept as the record of the live-applied fix.
- [x] **Landing page declutter**: removed the eyebrow chip ("Student-only, NIT Hamirpur"), the "Public, no login needed" and "Mirrored from nith.ac.in" chips, and the "Mirrored documents ... fetched in March 2026" caption; dashboard sidebar "Public" badges removed too.
- [x] **RD section reworked**: no more auto-trace on every result (rows only appear after explicitly hitting Trace), moved between the search form and the result card so tapping a year loads that result directly below — no scrolling up. The clicked person's own RD is never auto-shown.

## Phase 12 — SEO hardening + results keyword focus ✅

- [x] **Fake `aggregateRating` JSON-LD removed everywhere** (landing, results, per-roll, campus) — it violated Google's structured data policy and was a manual-action risk. Replaced with valid `Organization`/`WebApplication` schemas (provider + sameAs → nith.ac.in, results.nith.ac.in). Google verification meta tag untouched (line 86 of `layout.tsx`).
- [x] **Keyword-stuffed descriptions rewritten naturally** on landing, results, campus, explore (kept all target phrases: NIT Hamirpur results, NITH semester results, syllabus, timetables, cut-off).
- [x] **Results pages front and center**: h1 "NITH Results" → "NIT Hamirpur Results"; results title "NIT Hamirpur Results | NITH Semester Results"; per-roll titles now `${roll} - ${name} | NIT Hamirpur Result`; 8 FAQ entries (schema + visible) covering "how to check", "when declared", "previous year", "public?"; new "How NITH results work" section (roll format + SGPI/CGPI); breadcrumbs on `/results` and `/results/[roll]`.
- [x] **New public `/cutoff` page** — NIT Hamirpur cut-off guide (JoSAA opening/closing ranks, categories, rounds, official sources), FAQ + breadcrumb schema, honest content (no invented numbers), in sitemap + llms.txt.
- [x] **Campus page**: FAQ schema + visible FAQ (notices/syllabus/timetable), breadcrumb, cleaned description.
- [x] **Sitemap now includes recent rolls** — `/sitemap.xml` fetches the 500 most recently updated `results` rows (fallback to static if DB unreachable) so Google discovers per-roll pages.
- [x] **Favicon added** (`app/icon.svg`, ink tile + accent dot matching Logo) + og:image/twitter cards on all public subpages.
- [x] **Word-to-code ratio improved** without slop: real informational sections + FAQ content on results/campus/cutoff (no fake stats, no filler).
- [x] Lint 0 errors, `npm run build` passes, all routes compile (`/cutoff`, `/icon.svg` new).

## Phase 13 — Server response time (TTFB) ✅

- [x] **Root cause found**: every public page was server-rendered per request (ƒ) — `getUser()` auth round trips + DB queries + Cloudflare Worker cold start = ~1.28s TTFB. Seobility server score 78%.
- [x] **Public pages now static (○)**: `/`, `/results`, `/cutoff`, `/explore`, `/privacy`, `/login` prerendered as static HTML, served straight from the Cloudflare Pages CDN (no Worker invocation). Build output verified.
- [x] **Session awareness moved client-side**: new `SessionNav.tsx` (nav Dashboard/Sign in + bottom CTA variants), `Hero.tsx` self-checks the session; both read the cookie via the browser client. No server-side auth calls left on public pages.
- [x] **`NewNoticeBanner` self-fetches** the latest notice client-side — removed the last Supabase query from the landing page.
- [x] **`/campus` stays dynamic** (its notice list is DB content) but dropped its `getUser()` call; only the one notices query remains. `/dashboard` + `/results/[roll]` unchanged (auth/DB needed).
- [x] **Edge runtime moved per-page**: root layout no longer sets `runtime = "edge"` (it disabled static generation for everything); dynamic pages (`/dashboard`, `/campus`, `/results/[roll]`, auth/API routes) declare it explicitly so next-on-pages deployment still works.
- [x] **Duplicate h1 removed** on public `/results` ("Results & Leaderboard" from the component vs page h1) via `hideHeading` prop; dashboard keeps its h1. Single "NIT Hamirpur Results" h1 verified in static HTML.
- [x] **`sitemap.xml` is build-time static** (507 URLs: 7 core + 500 most-recent rolls, `fetched_at` order) — no per-request DB hit for crawlers; refreshes on each deploy.
- [x] Lint 0 errors; `next build` + `npx @cloudflare/next-on-pages@1` both pass; static assets verified (sitemap locs, single h1, JSON-LD, verification meta tag intact).
## Phase 14 — Gmail quick-mail on results ✅

- [x] **Gmail icon on every result person**: new `GmailLink.tsx` derives the student email (`<roll>@nith.ac.in`) from the roll number. Icon added to the result card header (next to roll no) and every RD year row. Clicking on mobile directly triggers native `mailto:<roll>@nith.ac.in` to launch the phone's mail app directly into the compose screen with the recipient pre-filled (empty body/subject), while desktop opens web compose in a new tab. No broken `googlegmail://` scheme or redirects; `/results` still static, lint 0 errors, build passes.

## Phase 15 — Overall B.Tech leaderboard (paginated) ✅ / ⏳ (needs `scripts/add-results-cg.sql` applied once)

- [x] **Gmail icons removed from leaderboard rows** (kept on result cards + RD rows) — rows stay clean tap-to-open navigation.
- [x] **Overall B.Tech leaderboard**: leaderboard filters gained "All batches" / "All branches (B.Tech)". When either is "all", it ranks every `B*` roll by CG with **server-side pagination** — 100 rows per page via PostgREST `.range()`, infinite scroll (IntersectionObserver on the scroll container), ~10 KB/page (only `roll_no, student_name, cg`). No full-table fetch, no lag.
- [x] **`results.cg` generated column**: `public.result_cg(details)` (immutable SQL fn, latest-semester CGPI) + `cg numeric generated always as ... stored` + `results_cg_idx (cg desc nulls last)`. In `supabase/schema.sql` for fresh installs and `scripts/add-results-cg.sql` for the live DB — **paste into the Supabase SQL editor** to enable true CG-ranked pages. Without it the UI auto-falls back (PGRST204) to roll-ordered pages of `details` with client-side CG sort + a hint note.
- [x] Specific batch+branch combos unchanged (single fetch, client sort). Lint 0 errors, build passes, route map identical (SEO untouched).

## Phase 16 — Cloudflare error 11021 fix (Worker CPU limits) ✅

Cloudflare Pages Functions got **error 11021 / "CPU limit was exceeded"** at ~500 visitors/day. Worker CPU per request is capped at 10ms (free) / 50ms (paid); every dynamic page visit was burning far more. Fixes:

- [x] **Middleware narrowed to `/dashboard` + `/login` only** — previously the matcher covered every route and `supabase.auth.getUser()` (a Supabase network round trip) ran on every page view, including public pages. Now: no session cookies → instant redirect/next, zero Supabase calls on public routes.
- [x] **`/campus` is now static HTML** — removed `runtime = "edge"` + the per-request 500-row Supabase fetch + SSR. `CampusMirror.tsx` fetches the notice list client-side (same pattern as `Results.tsx` / `NewNoticeBanner`). Zero Worker CPU per visit; faster TTFB (SEO positive).
- [x] **`/results/[roll]` prebuilt via `generateStaticParams`** — the 500 most recently fetched rolls (same set as the sitemap) are baked as static HTML at build (names in `<title>` + full result content, single memoized Supabase query per build). Roll pages are the most-crawled URLs (Googlebot hits all 500 sitemap rolls daily) — they now come straight off the CDN with zero Worker invocation. Rolls outside the set still render dynamically on the Worker (unchanged behavior).
- [x] Lint 0 errors, `npm run build` passes, route map identical (SEO untouched: titles, JSON-LD, canonical, verification meta intact).

## Phase 17 — College corner removed + scraper decoupled ✅

- [x] **`/campus` removed entirely**: `app/campus/page.tsx`, `CampusMirror.tsx`, `NewNoticeBanner.tsx`, `lib/nith-scraper.ts`, `scripts/scrape-campus.ts` deleted; `campus_notices` table + `campus-docs` bucket + policies dropped from `supabase/schema.sql`; `pdf-parse` dependency removed; landing/nav/footer/sidebar/sitemap/llms.txt/FAQ links cleaned up; landing bento now "Four tools, one campus".
- [x] **No on-demand results scraping**: `Results.tsx` `loadRoll` no longer calls `POST /api/results/scrape` on cache miss — it shows "Result not available on the college website for this roll number." (same for RD rows). The endpoint still exists (rate-limited, unused by UI).
- [x] **No 2026 batch in results**: leaderboard batch dropdown stopped at 2025. (Superseded in Phase 21: 2026 support added.)
- [x] **Leaderboard pages of 10**: `PAGE_SIZE` 100 → 10 rows per fetch (~1 KB/page, infinite scroll unchanged).
- [x] Lint 0 errors, build passes (no `/campus` route, static pages unchanged).

## Phase 18 — Leaderboard per branch only + campus-corner copy cleanup ✅

- [x] **Overall leaderboard removed**: "All batches" / "All branches (B.Tech)" options deleted from the Directory & Leaderboard filters. Each batch+branch combo now loads in a single fetch (`roll_no ilike batch+branch%`, `ORDER BY cg DESC` via the `cg` generated column; PGRST204 fallback → `details` + client-side CG sort + hint note). Pagination, infinite scroll, sentinel and page-of-10 code removed.
- [x] **Landing + metadata cleanup**: leftover "college notice mirror" (landing JSON-LD), "campus notices, syllabus and timetables" (metadata description), "college updates" (OG/twitter/JSON-LD descriptions), "college corner" (privacy page) copy replaced; README "College corner" rows replaced with Explore NITH.
- [x] **Explore NITH labels**: MATCOM now labeled "Club", Team ISTE NITH now labeled "Society".
- [x] Lint 0 errors, build passes (static route map unchanged).

## Phase 19 — Redirects for deleted routes (fix indexed 404s) ✅

Google-indexed visits were 404ing on routes deleted in earlier rebuilds (`/campus` removed Phase 17; `/sell`, `/my-items`, `/verify` removed in the Firebase→Supabase overhaul). All live routes verified 200 (`/`, `/results`, `/results/[roll]` both cases, `/explore`, `/cutoff`, `/privacy`, `/login`, `/dashboard`, `/sitemap.xml`, `/robots.txt`, `/og-image.png`, `/favicon.ico`).

- [x] **`public/_redirects`**: `/campus` + `/campus/*` → `/explore` (301); `/sell`, `/my-items` → `/dashboard` (301); `/verify` → `/login` (301). Picked up by Cloudflare Pages from the publish dir, same mechanism as `public/_headers`.
- [x] **Same rules in `next.config.ts` `redirects()`** (permanent/308 fallback): the live 404 was served by the Next worker (`x-matched-path: /404`), i.e. edge `_redirects` was bypassed, so the worker now 308s these paths itself. Near-zero CPU (middleware matcher skips them, no DB call).
- [x] No live code links to any of these (only stale mentions in history docs). `www.` host 404 is unfixable on `.pages.dev` (needs a custom domain + zone redirect rule).

## Phase 20 — Leaderboard filter persistence (bad-UX fix) ✅

- [x] **Filters survive result clicks + back navigation**: batch/branch/sort are saved to `sessionStorage` (`cc-leader-*`) on every change and restored on mount (validated against the allowed option lists; private-mode failures fall back to defaults). `/results` and `/results/[roll]` mount separate `Results` instances, so previously the filter reset to the default batch/CSE on every navigation. Now the same filter greets the user when they go back.
- [x] **Filter changes no longer wipe the open result card** (removed `setResult(null)` from the three filter dropdowns) — changing the directory filter on a `/results/[roll]` page used to blank the result you came to see.
- [x] **Reset button**: a ghost "Reset" button (lucide `RotateCcw`) appears next to the Sort dropdown whenever filters differ from defaults (26/CSE/Rank), restoring defaults in one tap.
- [x] Zero-risk shape: client state only in `src/components/Results.tsx` — no DB/RLS/API/middleware/SEO/metadata changes, no new dependencies, no extra queries (leaderboard fetch gated until stored filters are restored, so still exactly one fetch per filter state). Lint clean for the touched file, `npm run build` passes with the route map identical (`/results` static, `/results/[roll]` dynamic).

## Phase 21 — Results update readiness (2026 batch + semester update mode) ✅

- [x] **Supabase verified (2026-12-13)**: 5,487 `results` rows, batches 2020–2025 complete, admin key reads OK; portal has no `scheme26` yet.
- [x] **2026 support**: `YEARS` includes 26; full crawl default skips B.Tech 20/21/22 (8 semesters done) but still scrapes 22 dual (`DCS`/`DEC`, 5-year program). `BTECH_GRADUATED_YEARS=` re-includes them for back-paper runs.
- [x] **`npm run scrape:update`** (`UPDATE=1`): auto-detects the academic year (July–June); for 2026-27 targets B.Tech 26/25/24/23 + all active dual batches 26/25/24/23/22, skips rolls already refreshed today (same-day resume), `FORCE=1`/`UPDATE_SINCE` overrides.
- [x] **Faster scraping**: CSRF token cached per section (one POST per roll instead of GET+POST), 4 update workers at 120 ms, token refresh + retry if a page is not a real result or no-result page; 22-and-older dual rolls now detected under `dualdegreeYY`.
- [x] **`npm run results:check`**: Supabase row counts by batch, last fetch, live portal sections, next update target.
- [x] **Runbook**: `scripts/RESULTS-UPDATE.md` for results day.
- [x] **UI**: leaderboard batch dropdown includes 2026; search/RD already roll-generic.
- [x] Typecheck + targeted lint pass.

## Phase 22 — 2026 results refresh + result insights UI ✅

- [x] **2026 batch live**: `scheme26` sections discovered and scraped; 926 `26*` rows in Supabase (including dual DCS/DEC). Leaderboard batch filter now includes 2026 and restores stored `26` filters.
- [x] **Batch refresh (2026-12-30)**: all existing 2022–2026 rows refreshed except 7 portal-blocked 2023 rows (`23BCE006`, `23BPH012`, `23BPH022` return HTTP 500; `23BEE058`, `23BME014`, `23BME021`, `23BME055` return Result not Available RLL/UMC). 30 skipped `24BCH` rows and 3 `22` dual rows recovered via targeted retry and `scheme22`.
- [x] **Scraper fixes**: cached CSRF tokens, 4s timeout with 3 attempts, parallel retry workers, max-roll caps to skip branch tails, errors no longer count toward branch stop; misses file reflects unresolved rolls only.
- [x] **Result breakdown panel** (`ResultInsights.tsx`): Latest SGPI, Best SGPI, live per-branch batch rank, clickable SGPI-by-semester bars synced with semester accordions, best-semester highlight, and delta vs previous semester. Removed Average SGPI, Credits cleared, and Grade mix after design review.
- [x] **Result card polish**: target-CG impossible copy starts with "Sorry, this is not achievable"; source/fetched line removed; RD result cards stay compact without duplicate breakdown/target calculator; mobile verified at 390px and 360px.
- [x] Typecheck, lint, and production build pass.

## Remaining user actions

1. ✅ Keys pasted — done
2. ✅ Schema applied — done
3. ✅ **Google provider enabled** in Supabase → Authentication → Providers → Google
4. ✅ **Redirect URLs registered** in Supabase → Authentication → URL Configuration: added `http://**` (glob wildcard — matches any host/port/path, so `localhost`, future LAN IPs like `10.119.149.70:3000`, and any dev port all work forever). Site URL stays `http://localhost:3000`. When deploying later, set Site URL to the real domain and replace with `https://<domain>/**`.
5. ✅ `npm run dev` → test login, marketplace upload, results lookup — **done, working**
6. ✅ Results refresh complete for 2022–2026 `scheme` + dual batches (6,413 total rows); 7 stale 2023 rows remain portal-blocked (HTTP 500 / RLL-UMC).
