drop function if exists public.ensure_weekly_prompt();
delete from public.tech_posts where pinned = true;
