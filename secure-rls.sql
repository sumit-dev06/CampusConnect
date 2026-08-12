-- Remove dangerous true policies for results table
drop policy if exists "users can upsert results (scraper)" on public.results;
drop policy if exists "users can update results (scraper)" on public.results;

-- Remove dangerous true policies for campus_notices table
drop policy if exists "users can upsert campus notices (scraper)" on public.campus_notices;
drop policy if exists "users can update campus notices (scraper)" on public.campus_notices;

-- Remove dangerous true policies for campus-docs storage
drop policy if exists "users can upload campus docs (scraper)" on storage.objects;
drop policy if exists "users can update campus docs (scraper)" on storage.objects;
