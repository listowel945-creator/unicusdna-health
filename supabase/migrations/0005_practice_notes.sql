alter table public.comments add column if not exists parent_id uuid references public.comments(id) on delete cascade;
alter table public.comments add column if not exists is_author boolean not null default false;
alter table public.comments add column if not exists report_count integer not null default 0;
create index if not exists comments_parent_idx on public.comments (parent_id);

drop policy if exists "public can submit comments" on public.comments;
create policy "public can submit comments" on public.comments for insert to anon, authenticated
  with check (
    is_author = false
    and report_count = 0
    and (status = 'pending' or (status = 'approved' and content_slug like 'note-%'))
  );

drop policy if exists "admins add author replies" on public.comments;
create policy "admins add author replies" on public.comments for insert to authenticated
  with check (public.is_admin());

grant select (parent_id, is_author, report_count) on public.comments to anon, authenticated;

create or replace function public.check_comment_parent()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  parent record;
begin
  if new.parent_id is null then
    return new;
  end if;
  select content_slug, parent_id into parent from public.comments where id = new.parent_id;
  if not found or parent.content_slug <> new.content_slug or parent.parent_id is not null then
    raise exception 'invalid_parent: replies must answer a top-level comment on the same page' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

drop trigger if exists check_comment_parent on public.comments;
create trigger check_comment_parent before insert on public.comments for each row execute function public.check_comment_parent();

create table if not exists public.comment_reports (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  comment_id uuid not null references public.comments(id) on delete cascade,
  reason text not null check (char_length(reason) between 2 and 300)
);
alter table public.comment_reports enable row level security;
drop policy if exists "admins read reports" on public.comment_reports;
create policy "admins read reports" on public.comment_reports for select using (public.is_admin());
drop policy if exists "admins clear reports" on public.comment_reports;
create policy "admins clear reports" on public.comment_reports for delete using (public.is_admin());
grant select, delete on public.comment_reports to authenticated;

drop trigger if exists flood_guard on public.comment_reports;
create trigger flood_guard before insert on public.comment_reports for each row execute function public.flood_guard('30');

create or replace function public.report_comment(p_id uuid, p_reason text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_reason is null or char_length(trim(p_reason)) < 2 then
    p_reason := 'No reason given';
  end if;
  if not exists (select 1 from public.comments where id = p_id and status = 'approved') then
    return;
  end if;
  insert into public.comment_reports (comment_id, reason) values (p_id, left(trim(p_reason), 300));
  update public.comments
    set report_count = report_count + 1,
        status = case when report_count + 1 >= 3 and not is_author then 'pending' else status end
    where id = p_id;
end;
$$;
revoke execute on function public.report_comment(uuid, text) from public;
grant execute on function public.report_comment(uuid, text) to anon, authenticated;

insert into public.admins (email) values (lower('sarfolord8@gmail.com')) on conflict (email) do nothing;
