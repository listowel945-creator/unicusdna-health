-- Security hardening after the 17 Dec review. Safe to run more than once.
-- Paste into Supabase -> SQL Editor and press Run. Needs 0001 to 0005 first.

-- 1. Shared per-visitor limits (the server checks these before saving a form or calling the AI)
create table if not exists public.rate_limits (
  key text primary key,
  window_start timestamptz not null default now(),
  hits int not null default 0
);
alter table public.rate_limits enable row level security;
revoke all on public.rate_limits from anon, authenticated;

create or replace function public.hit_rate_limit(p_key text, p_limit int, p_window_seconds int)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  n int;
begin
  insert into public.rate_limits as r (key, window_start, hits) values (left(p_key, 200), now(), 1)
  on conflict (key) do update set
    window_start = case when r.window_start <= now() - make_interval(secs => p_window_seconds) then now() else r.window_start end,
    hits = case when r.window_start <= now() - make_interval(secs => p_window_seconds) then 1 else r.hits + 1 end
  returning hits into n;
  if random() < 0.01 then
    delete from public.rate_limits where window_start < now() - interval '2 days';
  end if;
  return n <= p_limit;
end;
$$;
revoke execute on function public.hit_rate_limit(text, int, int) from public, anon, authenticated;
grant execute on function public.hit_rate_limit(text, int, int) to service_role;

-- 2. Comments can only be added through the website (which checks spam, limits and open notes), never straight with the public key
drop policy if exists "public can submit comments" on public.comments;
revoke insert on public.comments from anon;

create or replace function public.comment_insert_defaults()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.created_at := now();
  new.report_count := 0;
  if new.is_author and not public.is_admin() then
    new.is_author := false;
  end if;
  return new;
end;
$$;
drop trigger if exists comment_insert_defaults on public.comments;
create trigger comment_insert_defaults before insert on public.comments for each row execute function public.comment_insert_defaults();

-- The per-visitor limits now do the real work; the site-wide cap stays only as a high last resort.
drop trigger if exists flood_guard on public.comments;
create trigger flood_guard before insert on public.comments for each row execute function public.flood_guard('120');
drop trigger if exists flood_guard on public.comment_reports;
create trigger flood_guard before insert on public.comment_reports for each row execute function public.flood_guard('120');

-- 3. Reports: each visitor counts once per comment; three different visitors hide it until reviewed
alter table public.comment_reports add column if not exists reporter text;
create unique index if not exists comment_reports_once on public.comment_reports (comment_id, reporter);

drop function if exists public.report_comment(uuid, text);
create or replace function public.report_comment(p_id uuid, p_reason text, p_reporter text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  reporters int;
begin
  if p_reporter is null or char_length(p_reporter) < 8 then
    return;
  end if;
  if p_reason is null or char_length(trim(p_reason)) < 2 then
    p_reason := 'No reason given';
  end if;
  if not exists (select 1 from public.comments where id = p_id and status = 'approved') then
    return;
  end if;
  insert into public.comment_reports (comment_id, reason, reporter)
    values (p_id, left(trim(p_reason), 300), left(p_reporter, 100))
    on conflict (comment_id, reporter) do nothing;
  if not found then
    return;
  end if;
  select count(distinct coalesce(reporter, id::text)) into reporters from public.comment_reports where comment_id = p_id;
  update public.comments
    set report_count = reporters,
        status = case when reporters >= 3 and not is_author then 'pending' else status end
    where id = p_id;
end;
$$;
revoke execute on function public.report_comment(uuid, text, text) from public, anon, authenticated;
grant execute on function public.report_comment(uuid, text, text) to service_role;

-- 4. The public no longer sees the original file names of library items
revoke select on public.reference_items from anon;
grant select (id, created_at, title, authors, edition, year, kind, tags, doi_url, summary, visibility, file_size) on public.reference_items to anon;

create or replace function public.public_reference_file(item uuid)
returns table (file_path text, file_name text)
language sql
stable
security definer
set search_path = public
as $$
  select r.file_path, r.file_name from public.reference_items r where r.id = item and r.visibility = 'public';
$$;
revoke execute on function public.public_reference_file(uuid) from public;
grant execute on function public.public_reference_file(uuid) to anon, authenticated;

-- 5. Admin list (already present; repeated so this file runs on its own)
insert into public.admins (email) values (lower('sarfolord8@gmail.com')) on conflict (email) do nothing;
