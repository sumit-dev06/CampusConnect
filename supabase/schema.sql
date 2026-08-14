-- ============================================================
-- CampusConnect — NIT Hamirpur
-- Full database schema. Run this in the Supabase SQL editor.
-- Re-runnable: all statements use CREATE ... IF NOT EXISTS.
-- ============================================================

-- ---------- PROFILES ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text,
  username text,               -- community handle (optional); shown instead of the real name
  roll_no text,
  hostel text,
  phone text,
  socials jsonb not null default '{}'::jsonb, -- { linkedin, github, leetcode, codeforces, website }
  avatar_url text,
  role text not null default 'student',
  created_at timestamptz not null default now()
);

create unique index if not exists profiles_username_lower_unique
  on public.profiles (lower(username)) where username is not null;

alter table public.profiles enable row level security;

create policy "profiles are viewable by everyone"
  on public.profiles for select using (true);

create policy "users can insert their own profile"
  on public.profiles for insert with check (auth.uid() = id);

create policy "users can update their own profile"
  on public.profiles for update using (auth.uid() = id);

-- ---------- AUTO-CREATE PROFILE ON SIGNUP ----------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.email),
    coalesce(
      new.raw_user_meta_data ->> 'avatar_url',
      new.raw_user_meta_data ->> 'picture'
    )
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ---------- ITEMS (Marketplace) ----------
create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  price numeric not null default 0,          -- 0 = free / give & take
  category text,
  image_url text,
  seller_id uuid not null references public.profiles (id) on delete cascade,
  status text not null default 'available',  -- available | sold | deleted
  created_at timestamptz not null default now()
);

alter table public.items enable row level security;

create policy "items are viewable by everyone"
  on public.items for select using (true);

create policy "users can create items"
  on public.items for insert with check (auth.uid() = seller_id);

create policy "users can update their own items"
  on public.items for update using (auth.uid() = seller_id);

create policy "users can delete their own items"
  on public.items for delete using (auth.uid() = seller_id);

-- ---------- LOST & FOUND ----------
create table if not exists public.lost_found (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('lost', 'found')),
  title text not null,
  location text,
  category text,
  description text,
  contact text,
  reporter_id uuid not null references public.profiles (id) on delete cascade,
  status text not null default 'open',       -- open | resolved
  created_at timestamptz not null default now()
);

alter table public.lost_found enable row level security;

create policy "lost_found is viewable by everyone"
  on public.lost_found for select using (true);

create policy "users can create lost_found reports"
  on public.lost_found for insert with check (auth.uid() = reporter_id);

create policy "users can update their own reports"
  on public.lost_found for update using (auth.uid() = reporter_id);

create policy "users can delete their own reports"
  on public.lost_found for delete using (auth.uid() = reporter_id);

-- ---------- TECH CORNER (community: discussions, build logs, collab requests) ----------
-- Replaces the old Connect feed (posts / post_likes / comments were dropped;
-- the old feed had no rows). Posts are text-only: title + markdown body + tags.
-- No photo upload here, by design.
create table if not exists public.tech_posts (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('discussion', 'build', 'collab')),
  title text not null,
  body text not null default '',
  tags text[] not null default '{}'::text[],
  author_id uuid references public.profiles (id) on delete set null, -- null = system post (weekly prompt)
  pinned boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.tech_posts enable row level security;

create policy "tech posts are viewable by everyone"
  on public.tech_posts for select using (true);

create policy "students can create tech posts"
  on public.tech_posts for insert with check (auth.uid() = author_id);

create policy "students can update their own tech posts"
  on public.tech_posts for update using (auth.uid() = author_id);

create policy "students can delete their own tech posts"
  on public.tech_posts for delete using (auth.uid() = author_id);

-- ---------- POST VOTES (upvotes) ----------
create table if not exists public.post_votes (
  post_id uuid not null references public.tech_posts (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

alter table public.post_votes enable row level security;

create policy "votes are viewable by everyone"
  on public.post_votes for select using (true);

create policy "students can vote"
  on public.post_votes for insert with check (auth.uid() = user_id);

create policy "students can remove their own votes"
  on public.post_votes for delete using (auth.uid() = user_id);

-- ---------- TECH COMMENTS (threaded, one level of replies) ----------
create table if not exists public.tech_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.tech_posts (id) on delete cascade,
  author_id uuid not null references public.profiles (id) on delete cascade,
  parent_id uuid references public.tech_comments (id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);

alter table public.tech_comments enable row level security;

create policy "comments are viewable by everyone"
  on public.tech_comments for select using (true);

create policy "students can comment"
  on public.tech_comments for insert with check (auth.uid() = author_id);

create policy "students can delete their own comments"
  on public.tech_comments for delete using (auth.uid() = author_id);

-- ---------- NOTIFICATIONS ----------
-- Owned per user; written by notify_collab_matches() (security definer RPC).
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  type text not null default 'collab',
  title text not null,
  post_id uuid references public.tech_posts (id) on delete cascade,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists notifications_user_id_idx
  on public.notifications (user_id, created_at desc);

alter table public.notifications enable row level security;

create policy "users can see their own notifications"
  on public.notifications for select using (auth.uid() = user_id);

create policy "users can update their own notifications"
  on public.notifications for update using (auth.uid() = user_id);

create policy "users can delete their own notifications"
  on public.notifications for delete using (auth.uid() = user_id);

-- ---------- TECH CORNER RPCs ----------

-- Notify students who upvoted or commented on any post sharing a tag with the
-- new collab request. Called from the client right after a collab post insert.
create or replace function public.notify_collab_matches(p_post_id uuid)
returns integer
language plpgsql
security definer set search_path = public
as $$
declare
  v_tags text[];
  v_author uuid;
  v_title text;
  v_count integer := 0;
begin
  select tags, author_id, title into v_tags, v_author, v_title
  from public.tech_posts where id = p_post_id;

  if v_tags is null or coalesce(array_length(v_tags, 1), 0) = 0 then
    return 0;
  end if;

  insert into public.notifications (user_id, type, title, post_id)
  select distinct matched.user_id, 'collab', 'New collab request: ' || v_title, p_post_id
  from (
    select v.user_id
    from public.post_votes v
    join public.tech_posts tp on tp.id = v.post_id
    where v.user_id <> coalesce(v_author, '00000000-0000-0000-0000-000000000000')
      and tp.author_id <> v_author
      and tp.tags && v_tags
    union
    select c.author_id
    from public.tech_comments c
    join public.tech_posts tp on tp.id = c.post_id
    where c.author_id <> coalesce(v_author, '00000000-0000-0000-0000-000000000000')
      and tp.author_id <> v_author
      and tp.tags && v_tags
  ) matched
  where not exists (
    select 1 from public.notifications n
    where n.user_id = matched.user_id and n.type = 'collab'
      and n.read = false and n.post_id = p_post_id
  );

  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

grant execute on function public.notify_collab_matches(uuid) to anon, authenticated;



-- ---------- RESULTS (scraped from NITH public results portal) ----------
-- One row per roll number. `details` is a JSONB array of semesters, each with
-- subjects + grades + SGPI/CGPI. Fetched via POST to results.nith.ac.in.
-- `cg` is a generated column (latest semester CGPI) used by the overall
-- B.Tech leaderboard for server-side ranking; see scripts/add-results-cg.sql
-- for the live-DB migration.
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

create table if not exists public.results (
  id uuid primary key default gen_random_uuid(),
  roll_no text not null unique,
  student_name text,
  father_name text,
  details jsonb not null default '[]'::jsonb,
  cg numeric generated always as (public.result_cg(details)) stored,
  fetched_at timestamptz not null default now()
);

alter table public.results enable row level security;

create policy "results are viewable by everyone"
  on public.results for select using (true);

create index if not exists results_cg_idx
  on public.results (cg desc nulls last);

-- ---------- CAMPUS NOTICES (mirror of nith.ac.in) ----------
-- One row per notice/document found on the college website. Categories:
-- announcements, academic, exam, syllabus, timetable, calendar, events.
-- `file_url` points at a mirrored copy in the campus-docs storage bucket when
-- the source is a PDF, so documents keep working when nith.ac.in is down.
create table if not exists public.campus_notices (
  id uuid primary key default gen_random_uuid(),
  category text not null,
  title text not null,
  source_url text not null,
  file_url text,
  notice_date date,
  -- Row order on the official nith.ac.in listing page (1 = first/top).
  -- Re-assigned on every scrape run so the site order always wins.
  position integer,
  created_at timestamptz not null default now(),
  unique (category, source_url)
);

alter table public.campus_notices enable row level security;

create policy "campus notices are viewable by everyone"
  on public.campus_notices for select using (true);

-- ---------- STORAGE BUCKETS ----------
insert into storage.buckets (id, name, public)
values ('item-images', 'item-images', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('campus-docs', 'campus-docs', true)
on conflict (id) do nothing;

create policy "public read item images"
  on storage.objects for select
  using (bucket_id = 'item-images');

create policy "authenticated users can upload item images"
  on storage.objects for insert
  with check (bucket_id = 'item-images' and auth.role() = 'authenticated');

create policy "public read avatars"
  on storage.objects for select
  using (bucket_id = 'avatars');

create policy "public read campus docs"
  on storage.objects for select
  using (bucket_id = 'campus-docs');
