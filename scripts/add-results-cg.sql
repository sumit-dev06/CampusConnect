-- Paste into Supabase Dashboard -> SQL editor and Run.
-- Adds a computed `cg` column to public.results so the "Overall B.Tech
-- leaderboard" can rank server-side (cheap ORDER BY + range pagination)
-- without fetching every student's full `details` jsonb.
-- The column is GENERATED, so it stays in sync automatically as new
-- results are scraped (no re-scrape or app changes needed).
create or replace function public.result_cg(details jsonb)
returns numeric
language sql
immutable
as $$
  select (regexp_match(e->>'cgpi', '=([\d.]+)'))[1]::numeric
  from jsonb_array_elements(details) with ordinality as t(e, ord)
  where e->>'cgpi' is not null
  order by ord desc
  limit 1
$$;

alter table public.results add column if not exists cg numeric
  generated always as (public.result_cg(details)) stored;

create index if not exists results_cg_idx
  on public.results (cg desc nulls last);
