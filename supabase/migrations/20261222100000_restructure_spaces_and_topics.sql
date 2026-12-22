-- Eureka Khong: split the former Topics collection into Spaces and Topics.
-- IMPORTANT:
--   * The existing public.topics table currently stores what the project calls Spaces.
--   * Existing posts.topic and posts.topics values are therefore preserved as
--     posts.primary_space and posts.spaces.
--   * New topic assignments use posts.topic and posts.topics.
--   * No existing post, space, or assignment is deleted.
--
-- Run this migration once in Supabase SQL Editor after taking a database backup.

begin;

-- 1. Preserve the existing Topics records as Spaces.
do $$
begin
  if to_regclass('public.spaces') is null
     and to_regclass('public.topics') is not null then
    alter table public.topics rename to spaces;
  end if;
end $$;

-- 2. Preserve the existing post-to-Space assignments under clear column names.
do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'posts' and column_name = 'topic'
  ) and not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'posts' and column_name = 'primary_space'
  ) then
    alter table public.posts rename column topic to primary_space;
  end if;

  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'posts' and column_name = 'topics'
  ) and not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'posts' and column_name = 'spaces'
  ) then
    alter table public.posts rename column topics to spaces;
  end if;
end $$;

-- 3. Create the new Topics collection. Every Topic belongs to one Space.
create table if not exists public.topics (
  slug text primary key,
  space_slug text not null references public.spaces(slug) on update cascade on delete restrict,
  name text not null,
  description text,
  cover text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists topics_space_slug_idx
  on public.topics (space_slug);

-- 4. Add new post-to-Topic assignments. The singular topic is the primary
--    Topic; topics stores any additional Topic slugs.
alter table public.posts
  add column if not exists topic text,
  add column if not exists topics text[] not null default '{}';

create index if not exists posts_primary_space_idx
  on public.posts (primary_space);

create index if not exists posts_topic_idx
  on public.posts (topic);

-- 5. Apply public-read / admin-write access to the new Topics table.
grant select on public.topics to anon;
grant select, insert, update, delete on public.topics to authenticated;
grant all on public.topics to service_role;

alter table public.topics enable row level security;

drop policy if exists "topics public read" on public.topics;
drop policy if exists "topics admin write" on public.topics;

create policy "topics public read"
  on public.topics for select
  using (true);

create policy "topics admin write"
  on public.topics for all
  using (private.has_role(auth.uid(), 'admin'))
  with check (private.has_role(auth.uid(), 'admin'));

-- 6. Ensure the renamed Spaces table retains the expected permissions and
--    policies. Existing policies follow the table when it is renamed.
grant select on public.spaces to anon;
grant select, insert, update, delete on public.spaces to authenticated;
grant all on public.spaces to service_role;

-- The old trigger follows the renamed table. Add a correctly named trigger
-- for the new Topics table.
drop trigger if exists topics_touch on public.topics;
create trigger topics_touch
  before update on public.topics
  for each row execute function public.touch_updated_at();

commit;

-- Verification queries. Run separately after the migration:
-- select count(*) as spaces_count from public.spaces;
-- select count(*) as topics_count from public.topics;
-- select count(*) as posts_with_primary_space from public.posts where primary_space is not null;
-- select count(*) as posts_with_additional_spaces from public.posts where cardinality(spaces) > 0;
