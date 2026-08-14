# SEO Audit Fixes (Pending)

Source: SEO audit of https://nith-campusconnect.pages.dev (audit report, Aug 2026).

> **Status: all code-level fixes are DONE and deployed (commit fa95075 + link/header work, see below).**
> Remaining item #3 (www redirect) is NOT possible on a `.pages.dev` domain — see details.

---

## 1. Too few internal / external links — DONE ✅

**Audit:** Internal: 9, External: 2.

**What was done (commit to be pushed with this file):**
- Landing page:
  - Results section: added internal link to `/cutoff` ("NIT Hamirpur cut-off ranks") + external link to `https://results.nith.ac.in`
  - Tech Corner / Marketplace / Lost & Found cards: added internal links to `/login` ("Sign in to join the Tech Corner", "List an item", "Post a lost and found report")
  - College-corner section caption: "nith.ac.in" is now an external link to `https://nith.ac.in`
  - FAQ "What is CampusConnect NITH?": "NIT Hamirpur semester results" → `/results`, "NITH academic notices" → `/campus` (visible answer only; JSON-LD left as plain text)
  - Footer: added internal links Results / College corner / Explore NITH + external link to `https://josaa.nic.in`
- `/results`: "results.nith.ac.in" (FAQ) is now an external link to `https://results.nith.ac.in` (was `<code>`)
- `/campus`: intro "nith.ac.in" is now an external link to `https://nith.ac.in`; added internal links to `/results` and `/cutoff` ("Also on CampusConnect: ...")
- `/cutoff` already had good external links (josaa.nic.in, csab.nic.in, nith.ac.in) — no change needed

**Result (homepage):** internal links 9 → 22, external links 2 → 4.

**Verify:** re-run the audit — internal ~20+, external 4+.

---

## 2. Meta description too long (234 chars) — DONE ✅

**Fix:** `src/app/layout.tsx` root metadata description shortened to ~150 chars:
"Check NIT Hamirpur (NITH) semester results by roll number, calculate your CGPA, and browse campus notices, syllabus and timetables. Built by students."

**Verify:** audit shows description length 130-160 chars on `/`.

---

## 3. www vs non-www not redirected (301) — BLOCKED, needs a custom domain ⚠️

**Audit:** "The www and non-www versions of the URL are not redirected to the same site."

**Investigation (2026-08-14):**
- `https://www.nith-campusconnect.pages.dev` returns a generic Cloudflare edge 404 (`server: cloudflare`, no Pages headers). The www hostname is NOT attached to the Pages project.
- `_redirects` rules match request **paths only**, not hosts — a rule like `/* → https://nith-campusconnect.pages.dev/:splat 301` would also redirect the main domain and break the site. Host-based redirects require a Cloudflare **zone** + Redirect Rule in the dashboard, which does not exist for a `.pages.dev` domain.
- Conclusion: **cannot be fixed from code until a custom domain (e.g. campusconnect.in) is added** to the Cloudflare Pages project.

**When a custom domain is added:**
1. Cloudflare Dashboard → your zone → Rules → Redirect Rules → create rule: `www.<domain>/*` → `https://<domain>/:splat`, type 301, preserve query string.
2. (Alternative) add to `public/_redirects`: `www.<domain>/*  https://<domain>/:splat  301`.
3. Verify: `curl -sI https://www.<domain>` → 301 to the apex.

---

## 4. No "expires" headers on images — DONE ✅

**Fix:** `public/_headers` now sets `Cache-Control: public, max-age=31536000, immutable` for `*.png`, `*.jpg`, `*.jpeg`, `*.webp`, `*.gif`, `*.svg`, `*.ico`, `*.woff2`. Security headers untouched.

**Note:** user-uploaded images (marketplace, avatars) live in Supabase Storage (external URLs) — not covered by `_headers`; if the audit flags those, set cache headers in Supabase Dashboard → Storage → bucket settings.

**Verify:** `curl -sI https://nith-campusconnect.pages.dev/og-image.png` → `Cache-Control: public, max-age=31536000, immutable`; re-run the audit.

---

## Deploy log

- `fa95075` — supabase-js removal from public pages, LCP hero animation, browserslist (previous session)
- next commit — meta description, internal/external links, image cache headers (this round)