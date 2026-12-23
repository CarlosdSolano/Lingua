-- LINGUA · Supabase schema v2
-- Run in Supabase SQL Editor. Uses auth.uid() row ownership and idempotent policies.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  active_language text not null default 'English',
  active_world text not null default 'The English Forest',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.user_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  lessons_completed integer not null default 0 check (lessons_completed >= 0),
  practice_minutes integer not null default 0 check (practice_minutes >= 0),
  completed_stations text[] not null default '{}',
  updated_at timestamptz not null default now()
);
create table if not exists public.vocabulary (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  word text not null,
  meaning text not null,
  language text not null,
  created_at timestamptz not null default now()
);
create index if not exists vocabulary_user_created_idx on public.vocabulary(user_id, created_at desc);
create table if not exists public.writing_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  content text not null default '',
  language text not null default 'English',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.user_progress enable row level security;
alter table public.vocabulary enable row level security;
alter table public.writing_notes enable row level security;

drop policy if exists "profiles own row" on public.profiles;
create policy "profiles own row" on public.profiles for all using (auth.uid() = id) with check (auth.uid() = id);
drop policy if exists "progress own row" on public.user_progress;
create policy "progress own row" on public.user_progress for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "vocabulary own rows" on public.vocabulary;
create policy "vocabulary own rows" on public.vocabulary for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "notes own rows" on public.writing_notes;
create policy "notes own rows" on public.writing_notes for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- A new auth user receives a profile row. Metadata is supplied by the app's sign-up form.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'display_name', 'Viajero LINGUA'))
  on conflict (id) do nothing;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created_lingua on auth.users;
create trigger on_auth_user_created_lingua after insert on auth.users
for each row execute procedure public.handle_new_user();

-- Migration safety for an existing v1 table created before the unique user_id rule.
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'writing_notes_user_id_key'
      and conrelid = 'public.writing_notes'::regclass
  ) then
    alter table public.writing_notes add constraint writing_notes_user_id_key unique (user_id);
  end if;
end $$;
