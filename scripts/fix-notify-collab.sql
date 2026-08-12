-- Paste into Supabase Dashboard -> SQL editor and Run.
-- Fixes notify_collab_matches: tech_comments uses author_id, not user_id.
-- The old function errored with "column c.user_id does not exist", so collab
-- notifications were never created.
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
