-- =========================================================
-- Dumb Thought — Supabase PostgreSQL Schema
-- =========================================================
-- Run this in the Supabase SQL editor, or via `supabase db push`
-- after adding it to your migrations folder.
-- =========================================================

-- ---------------------------------------------------------
-- 0. Extensions
-- ---------------------------------------------------------
create extension if not exists "uuid-ossp";
create extension if not exists "pg_trgm"; -- for fast ILIKE/search on title & body

-- ---------------------------------------------------------
-- 1. Profiles (mirrors auth.users, 1:1)
-- ---------------------------------------------------------
-- Supabase Auth already stores users in auth.users, which we should never
-- modify directly. We keep a public `profiles` table so we can safely
-- reference user data from other tables/policies and store app-specific
-- fields (display name, avatar, etc).

create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  email       text not null,
  display_name text,
  avatar_url  text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

comment on table public.profiles is 'App-level user profile, 1:1 with auth.users';

-- Auto-create a profile row whenever a new auth user signs up
create function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, display_name, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    new.raw_user_meta_data ->> 'avatar_url'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ---------------------------------------------------------
-- 2. Categories
-- ---------------------------------------------------------
create table public.categories (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid not null references public.profiles (id) on delete cascade,
  name        text not null,
  color       text, -- optional hex accent, kept subtle in a monochrome UI
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),

  constraint categories_name_not_blank check (btrim(name) <> ''),
  constraint categories_unique_name_per_user unique (user_id, name)
);

create index categories_user_id_idx on public.categories (user_id);

-- ---------------------------------------------------------
-- 3. Notes
-- ---------------------------------------------------------
create table public.notes (
  id            uuid primary key default uuid_generate_v4(),
  user_id       uuid not null references public.profiles (id) on delete cascade,
  category_id   uuid references public.categories (id) on delete set null,
  title         text not null default 'Untitled Note',
  body          text not null default '', -- raw markdown (Discord-style)
  is_pinned     boolean not null default false,
  pinned_at     timestamptz, -- used to order pins & to evict oldest if needed
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index notes_user_id_idx on public.notes (user_id);
create index notes_category_id_idx on public.notes (category_id);
create index notes_user_updated_idx on public.notes (user_id, updated_at desc);
create index notes_user_pinned_idx on public.notes (user_id, is_pinned);

-- Full text / trigram search index on title + body for the search bar
create index notes_title_trgm_idx on public.notes using gin (title gin_trgm_ops);
create index notes_body_trgm_idx on public.notes using gin (body gin_trgm_ops);

-- ---------------------------------------------------------
-- 4. Enforce "max 3 pinned notes per user" at the DB level
-- ---------------------------------------------------------
create function public.enforce_pin_limit()
returns trigger
language plpgsql
as $$
declare
  pinned_count int;
begin
  if new.is_pinned = true and (tg_op = 'INSERT' or old.is_pinned = false) then
    select count(*) into pinned_count
    from public.notes
    where user_id = new.user_id
      and is_pinned = true
      and id <> new.id;

    if pinned_count >= 3 then
      raise exception 'PIN_LIMIT_REACHED: You can only pin up to 3 notes. Unpin one first.'
        using errcode = 'P0001';
    end if;

    new.pinned_at := now();
  elsif new.is_pinned = false then
    new.pinned_at := null;
  end if;

  return new;
end;
$$;

create trigger trg_enforce_pin_limit
  before insert or update of is_pinned on public.notes
  for each row execute procedure public.enforce_pin_limit();

-- ---------------------------------------------------------
-- 5. updated_at auto-touch triggers
-- ---------------------------------------------------------
create function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trg_notes_touch_updated_at
  before update on public.notes
  for each row execute procedure public.touch_updated_at();

create trigger trg_categories_touch_updated_at
  before update on public.categories
  for each row execute procedure public.touch_updated_at();

create trigger trg_profiles_touch_updated_at
  before update on public.profiles
  for each row execute procedure public.touch_updated_at();

-- ---------------------------------------------------------
-- 6. Helpful view: categories with note counts
-- ---------------------------------------------------------
create view public.categories_with_counts as
select
  c.*,
  count(n.id) as note_count
from public.categories c
left join public.notes n on n.category_id = c.id
group by c.id;

-- ---------------------------------------------------------
-- 7. Row Level Security
-- ---------------------------------------------------------
alter table public.profiles   enable row level security;
alter table public.categories enable row level security;
alter table public.notes      enable row level security;

-- Profiles: a user can only see/update their own profile
create policy "Profiles are viewable by owner"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Profiles are updatable by owner"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Categories: full CRUD, owner only
create policy "Categories are viewable by owner"
  on public.categories for select
  using (auth.uid() = user_id);

create policy "Categories are insertable by owner"
  on public.categories for insert
  with check (auth.uid() = user_id);

create policy "Categories are updatable by owner"
  on public.categories for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Categories are deletable by owner"
  on public.categories for delete
  using (auth.uid() = user_id);

-- Notes: full CRUD, owner only
create policy "Notes are viewable by owner"
  on public.notes for select
  using (auth.uid() = user_id);

create policy "Notes are insertable by owner"
  on public.notes for insert
  with check (auth.uid() = user_id);

create policy "Notes are updatable by owner"
  on public.notes for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Notes are deletable by owner"
  on public.notes for delete
  using (auth.uid() = user_id);

-- ---------------------------------------------------------
-- 8. Realtime (optional, enables live sync across tabs/devices)
-- ---------------------------------------------------------
alter publication supabase_realtime add table public.notes;
alter publication supabase_realtime add table public.categories;
