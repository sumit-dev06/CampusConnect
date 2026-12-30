# Results update runbook (NITH)

Last verified: 2026-12-13. At that time the `results` table had 5,487 rows (2020–2025 complete), the Supabase admin key worked, and the portal had no `scheme26` section yet.

## When new results drop

```bash
npm run results:check     # Supabase + portal sections + what update mode will target
npm run scrape:update     # active batches only, resume-aware, fast
```

If `results:check` says the current batch (e.g. 2026) is missing, wait for the portal to publish that section. `ONLY_YEARS=26 npm run scrape:update` verifies just that batch and exits instead of crawling the older active batches.

Then retry anything the portal hiccuped on:

```bash
ONLY_MISSES=scripts/scrape-misses.log npm run scrape:all
```

Deploy after the scrape (`npm run build`, or the usual deploy command) so the build-time `/sitemap.xml` lists the new rolls. Roll pages themselves render on demand.

## What `scrape:update` does

- Auto-detects the academic year (July–June). For 2026-27 it targets **B.Tech 26, 25, 24, 23** and **all active dual batches 26, 25, 24, 23, 22**.
- Skips B.Tech 20/21/22: 2022 B.Tech has finished all 8 semesters. Dual is a 5-year program, so every dual batch from 26 down to 22 still has semesters left.
- Refreshes rolls whose `fetched_at` is before today. Rerunning the same day resumes and skips rolls already refreshed. `FORCE=1` re-scrapes every active roll; `UPDATE_SINCE=<iso-timestamp>` overrides the resume cutoff. If a second batch drops later the same day, use `ONLY_YEARS=<batch> FORCE=1 npm run scrape:update`.
- Caches each section's CSRF token, so it does one POST per roll instead of a GET + POST.
- Uses 4 parallel workers with a 120 ms politeness gap (about 10 requests/sec). Use `CONCURRENCY=3 DELAY_MS=150` if the portal feels slow, or `CONCURRENCY=6 DELAY_MS=80` to push faster.

## Useful one-offs

```bash
ONLY_YEARS=26 npm run scrape:update          # only the new batch
ONLY_YEARS=22 npm run scrape:update          # only 22 dual (DCS/DEC)
FORCE=1 npm run scrape:update                # refresh every active roll
CONCURRENCY=5 DELAY_MS=100 npm run scrape:update   # faster, be polite
CONCURRENCY=1 DELAY_MS=300 npm run scrape:update   # gentlest

# Add 2022 B.Tech back into a back-paper refresh (empty var = include all)
BTECH_GRADUATED_YEARS= FORCE=1 ONLY_YEARS=22 npm run scrape:all

# Retry only the unresolved rolls from the last run
ONLY_MISSES=scripts/scrape-misses.log npm run scrape:all

# Stats, last fetch, portal sections, next update target
npm run results:check
```

Other knobs: `MAX_ROLL` (per-branch ceiling, default 250), `STOP_AFTER` (consecutive misses before moving to the next branch, default 15), `MISSES_FILE` (default `scripts/scrape-misses.log`), `UPDATE_BTECH_YEARS` / `UPDATE_DUAL_YEARS` (override the auto-detected active batches).

The misses log uses `NF <roll>` (no result on the portal) and `ERR <roll>` (request or DB failure). A clean finish leaves only genuinely missing rolls.

## Portal facts

- B.Tech rolls: `YY + B + branch + NNN` under `schemeYY`. Dual rolls: `YY + D + branch + NNN`.
- Dual `DEC`/`DCS` for 2023+ are served by `schemeYY`; 2022 and older use `dualdegreeYY`.
- Results start at roll `001`, so enumeration from 001 is correct.
- The UI never scrapes on demand. A roll is visible only after it is in `results`.
