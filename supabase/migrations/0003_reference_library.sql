-- Reference Library: private clinical books, articles and research papers for admins only.
-- Safe to run more than once. Paste into Supabase → SQL Editor and press Run.
-- Needs 0001_init.sql and 0002_security.sql (for public.is_admin()).

-- 1. Catalogue table
create table if not exists public.reference_items (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  title text not null check (char_length(title) between 1 and 300),
  authors text check (char_length(authors) <= 500),
  edition text check (char_length(edition) <= 100),
  year int check (year between 1800 and 2100),
  kind text not null default 'book' check (kind in ('book', 'article', 'research_paper', 'guideline', 'other')),
  tags text[] not null default '{}',
  doi_url text check (char_length(doi_url) <= 500),
  notes text check (char_length(notes) <= 5000),
  file_path text not null unique,
  file_name text not null,
  file_size bigint,
  mime_type text,
  uploaded_by text default (auth.jwt() ->> 'email')
);
create index if not exists reference_items_created_idx on public.reference_items (created_at desc);
create index if not exists reference_items_tags_idx on public.reference_items using gin (tags);

alter table public.reference_items enable row level security;
drop policy if exists "admins manage reference items" on public.reference_items;
create policy "admins manage reference items" on public.reference_items
  for all using (public.is_admin()) with check (public.is_admin());
revoke all on public.reference_items from anon;
grant select, insert, update, delete on public.reference_items to authenticated;

-- 2. Private storage bucket (never public: copyrighted texts stay behind the admin login)
insert into storage.buckets (id, name, public, allowed_mime_types)
values (
  'reference-library', 'reference-library', false,
  array[
    'application/pdf',
    'application/epub+zip',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'text/plain'
  ]
)
on conflict (id) do update set public = false, allowed_mime_types = excluded.allowed_mime_types;

-- 3. Only admins can read, upload, change or delete files in the bucket
drop policy if exists "admins read reference files" on storage.objects;
create policy "admins read reference files" on storage.objects
  for select to authenticated using (bucket_id = 'reference-library' and public.is_admin());
drop policy if exists "admins upload reference files" on storage.objects;
create policy "admins upload reference files" on storage.objects
  for insert to authenticated with check (bucket_id = 'reference-library' and public.is_admin());
drop policy if exists "admins update reference files" on storage.objects;
create policy "admins update reference files" on storage.objects
  for update to authenticated using (bucket_id = 'reference-library' and public.is_admin())
  with check (bucket_id = 'reference-library' and public.is_admin());
drop policy if exists "admins delete reference files" on storage.objects;
create policy "admins delete reference files" on storage.objects
  for delete to authenticated using (bucket_id = 'reference-library' and public.is_admin());

-- 4. Admin list (already present; repeated so this file runs on its own)
insert into public.admins (email) values (lower('sarfolord8@gmail.com')) on conflict (email) do nothing;
