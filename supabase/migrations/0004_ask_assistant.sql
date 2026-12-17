-- Instant answers on the Ask page from the Reference Library, and a public Library page.
-- Safe to run more than once. Paste into Supabase → SQL Editor and press Run.
-- Needs 0001, 0002 and 0003 first.

-- 1. Per-item switch: only items you mark "use for AI answers" are ever searched
alter table public.reference_items add column if not exists use_for_ai boolean not null default false;
alter table public.reference_items add column if not exists indexed_at timestamptz;
alter table public.reference_items add column if not exists index_error text;
alter table public.reference_items add column if not exists chunk_count int not null default 0;

-- 2. Searchable text, split into passages (admins and the server only; never the public key)
create table if not exists public.reference_chunks (
  id bigint generated always as identity primary key,
  item_id uuid not null references public.reference_items(id) on delete cascade,
  chunk_index int not null,
  page int,
  content text not null,
  fts tsvector generated always as (to_tsvector('english', content)) stored
);
create index if not exists reference_chunks_item_idx on public.reference_chunks (item_id);
create index if not exists reference_chunks_fts_idx on public.reference_chunks using gin (fts);
alter table public.reference_chunks enable row level security;
drop policy if exists "admins manage reference chunks" on public.reference_chunks;
create policy "admins manage reference chunks" on public.reference_chunks
  for all using (public.is_admin()) with check (public.is_admin());
revoke all on public.reference_chunks from anon;
grant select, insert, delete on public.reference_chunks to authenticated;

-- 3. Search: any-word match ranked by relevance, only over items switched on for AI.
--    Only the server (service role) can call it, so the public can't read book text.
create or replace function public.search_reference_chunks(q text, k int default 8)
returns table (chunk_id bigint, item_id uuid, title text, authors text, edition text, year int, kind text, page int, content text, rank real)
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  terms text;
  tq tsquery;
begin
  select string_agg(quote_literal(l), ' | ') into terms
  from unnest(tsvector_to_array(to_tsvector('english', coalesce(q, '')))) as l;
  if terms is null then return; end if;
  tq := to_tsquery('simple', terms);
  return query
    select c.id, c.item_id, i.title, i.authors, i.edition, i.year, i.kind, c.page, c.content,
           ts_rank_cd(c.fts, tq, 32)::real as rank
    from public.reference_chunks c
    join public.reference_items i on i.id = c.item_id
    where i.use_for_ai and c.fts @@ tq
    order by rank desc
    limit least(greatest(k, 1), 20);
end;
$$;
revoke execute on function public.search_reference_chunks(text, int) from public, anon, authenticated;
grant execute on function public.search_reference_chunks(text, int) to service_role;

-- 4. Log of every AI answer, for review in /admin/answers
create table if not exists public.ai_answers (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  question text not null check (char_length(question) between 5 and 1000),
  answer text,
  sources jsonb not null default '[]',
  urgent boolean not null default false,
  status text not null default 'new' check (status in ('new', 'reviewed', 'needs_follow_up')),
  admin_notes text,
  model text,
  input_tokens int,
  output_tokens int
);
create index if not exists ai_answers_created_idx on public.ai_answers (created_at desc);
alter table public.ai_answers enable row level security;
drop policy if exists "admins manage ai answers" on public.ai_answers;
create policy "admins manage ai answers" on public.ai_answers
  for all using (public.is_admin()) with check (public.is_admin());
revoke all on public.ai_answers from anon;
grant select, update, delete on public.ai_answers to authenticated;

drop trigger if exists flood_guard on public.ai_answers;
create trigger flood_guard before insert on public.ai_answers for each row execute function public.flood_guard('30');

-- 5. Public Library page: you choose per item who sees it
--    private  = admins only (default)
--    citation = public sees title, authors, summary and DOI/link, never the file (for copyrighted books)
--    public   = public can also read and download the file (only for open-access material you may share)
alter table public.reference_items add column if not exists visibility text not null default 'private';
alter table public.reference_items drop constraint if exists reference_items_visibility_check;
alter table public.reference_items add constraint reference_items_visibility_check check (visibility in ('private', 'citation', 'public'));
alter table public.reference_items add column if not exists summary text check (char_length(summary) <= 2000);

drop policy if exists "public reads listed references" on public.reference_items;
create policy "public reads listed references" on public.reference_items
  for select to anon using (visibility in ('citation', 'public'));
-- The public key sees only these columns (never your private notes or file paths).
revoke all on public.reference_items from anon;
grant select (id, created_at, title, authors, edition, year, kind, tags, doi_url, summary, visibility, file_name, file_size) on public.reference_items to anon;

create or replace function public.is_public_reference_file(p text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.reference_items where file_path = p and visibility = 'public');
$$;
grant execute on function public.is_public_reference_file(text) to anon, authenticated;

-- The public download link needs the file's storage path, but only for "public with download" items.
create or replace function public.public_reference_file_path(item uuid)
returns text
language sql
stable
security definer
set search_path = public
as $$
  select file_path from public.reference_items where id = item and visibility = 'public';
$$;
grant execute on function public.public_reference_file_path(uuid) to anon, authenticated;

drop policy if exists "public reads open reference files" on storage.objects;
create policy "public reads open reference files" on storage.objects
  for select to anon using (bucket_id = 'reference-library' and public.is_public_reference_file(name));

-- 6. Admin list (already present; repeated so this file runs on its own)
insert into public.admins (email) values (lower('sarfolord8@gmail.com')) on conflict (email) do nothing;
