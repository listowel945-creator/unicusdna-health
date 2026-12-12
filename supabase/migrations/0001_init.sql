-- unicusdna database: run once in Supabase → SQL Editor → New query → Run.
-- Safe defaults: Row Level Security is ON for every table. The public can only
-- INSERT into the forms; only listed admins can read or change anything.

create extension if not exists "pgcrypto";

-- Admin allowlist ------------------------------------------------------------
create table if not exists public.admins (
  email text primary key,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;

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
  );
$$;

drop policy if exists "admins read own list" on public.admins;
create policy "admins read own list" on public.admins for select using (public.is_admin());
-- Newer Supabase projects don't grant API access to new objects automatically.
grant usage on schema public to anon, authenticated;
grant execute on function public.is_admin() to anon, authenticated;

-- Ask a health professional -------------------------------------------------
create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  category text not null,
  question text not null check (char_length(question) between 15 and 1000),
  age_range text,
  status text not null default 'new' check (status in ('new', 'in_review', 'answered', 'published', 'declined')),
  admin_notes text
);
alter table public.questions enable row level security;
drop policy if exists "public can submit questions" on public.questions;
create policy "public can submit questions" on public.questions for insert to anon, authenticated
  with check (status = 'new' and admin_notes is null);
drop policy if exists "admins manage questions" on public.questions;
create policy "admins manage questions" on public.questions for all using (public.is_admin()) with check (public.is_admin());

-- Contact form ---------------------------------------------------------------
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) <= 120),
  email text not null check (char_length(email) <= 200),
  reason text not null,
  message text not null check (char_length(message) between 5 and 4000),
  status text not null default 'new' check (status in ('new', 'replied', 'archived'))
);
alter table public.contact_messages enable row level security;
drop policy if exists "public can send messages" on public.contact_messages;
create policy "public can send messages" on public.contact_messages for insert to anon, authenticated with check (status = 'new');
drop policy if exists "admins manage messages" on public.contact_messages;
create policy "admins manage messages" on public.contact_messages for all using (public.is_admin()) with check (public.is_admin());

-- Reader comments (moderated) ------------------------------------------------
create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  content_slug text not null,
  display_name text not null check (char_length(display_name) between 2 and 60),
  email text not null,
  body text not null check (char_length(body) between 2 and 2000),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected'))
);
create index if not exists comments_slug_idx on public.comments (content_slug, status);
alter table public.comments enable row level security;
drop policy if exists "public can submit comments" on public.comments;
create policy "public can submit comments" on public.comments for insert to anon, authenticated with check (status = 'pending');
drop policy if exists "public reads approved comments" on public.comments;
create policy "public reads approved comments" on public.comments for select using (status = 'approved' or public.is_admin());
drop policy if exists "admins moderate comments" on public.comments;
create policy "admins moderate comments" on public.comments for update using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admins delete comments" on public.comments;
create policy "admins delete comments" on public.comments for delete using (public.is_admin());
-- Email addresses of commenters are never exposed publicly:
revoke select on public.comments from anon;
grant select (id, created_at, content_slug, display_name, body, status) on public.comments to anon;

-- Newsletter -----------------------------------------------------------------
create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  email text not null unique check (char_length(email) <= 200),
  source text,
  unsubscribed boolean not null default false
);
alter table public.newsletter_subscribers enable row level security;
drop policy if exists "public can subscribe" on public.newsletter_subscribers;
create policy "public can subscribe" on public.newsletter_subscribers for insert to anon, authenticated with check (unsubscribed = false);
drop policy if exists "admins manage subscribers" on public.newsletter_subscribers;
create policy "admins manage subscribers" on public.newsletter_subscribers for all using (public.is_admin()) with check (public.is_admin());

-- Page views (anonymous counts only, no personal data) -----------------------
create table if not exists public.page_views (
  path text primary key,
  views bigint not null default 0,
  updated_at timestamptz not null default now()
);
alter table public.page_views enable row level security;
drop policy if exists "admins read views" on public.page_views;
create policy "admins read views" on public.page_views for select using (public.is_admin());

create or replace function public.record_view(p_path text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_path is null or char_length(p_path) > 200 or p_path !~ '^/' then
    return;
  end if;
  insert into public.page_views (path, views) values (p_path, 1)
  on conflict (path) do update set views = page_views.views + 1, updated_at = now();
end;
$$;
grant execute on function public.record_view(text) to anon, authenticated;

-- Table access for the website (Row Level Security above still decides which rows).
grant select, insert, update, delete on public.questions, public.contact_messages, public.newsletter_subscribers to authenticated;
grant insert on public.questions, public.contact_messages, public.newsletter_subscribers, public.comments to anon;
grant select, insert, update, delete on public.comments to authenticated;
grant select on public.admins, public.page_views to authenticated;

-- FINAL STEP: replace you@example.com with the email you sign in with.
insert into public.admins (email) values (lower('you@example.com')) on conflict (email) do nothing;
