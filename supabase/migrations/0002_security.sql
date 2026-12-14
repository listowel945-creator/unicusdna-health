create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admins
    where lower(trim(email)) = lower(trim(coalesce(auth.jwt() ->> 'email', '')))
  )
  and (
    coalesce(auth.jwt() ->> 'aal', 'aal1') = 'aal2'
    or not exists (
      select 1 from auth.mfa_factors
      where user_id = auth.uid() and status = 'verified'
    )
  );
$$;
grant execute on function public.is_admin() to anon, authenticated;

revoke select on public.comments from anon, authenticated;
grant select (id, created_at, content_slug, display_name, body, status) on public.comments to anon, authenticated;

create or replace function public.flood_guard()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  recent int;
  max_per_minute int := tg_argv[0]::int;
begin
  execute format('select count(*) from %I.%I where created_at > now() - interval ''1 minute''', tg_table_schema, tg_table_name)
    into recent;
  if recent >= max_per_minute then
    raise exception 'rate_limited: too many submissions, try again in a minute' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

drop trigger if exists flood_guard on public.questions;
create trigger flood_guard before insert on public.questions for each row execute function public.flood_guard('20');
drop trigger if exists flood_guard on public.contact_messages;
create trigger flood_guard before insert on public.contact_messages for each row execute function public.flood_guard('20');
drop trigger if exists flood_guard on public.comments;
create trigger flood_guard before insert on public.comments for each row execute function public.flood_guard('30');
drop trigger if exists flood_guard on public.newsletter_subscribers;
create trigger flood_guard before insert on public.newsletter_subscribers for each row execute function public.flood_guard('30');

revoke update, delete on public.questions, public.contact_messages, public.newsletter_subscribers, public.comments, public.page_views from anon;

insert into public.admins (email) values (lower('sarfolord8@gmail.com')) on conflict (email) do nothing;
