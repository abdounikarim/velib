-- Member area (step 106): favorites, preferences and the reservation history
-- of each user. Row Level Security: users read and write their own rows only;
-- the public anon key in the page grants nothing else. Deleting the user
-- (api/account.js) deletes their rows.
-- Run it once in the Supabase SQL editor, or with `supabase db push`.

create table public.favorites (
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  city text not null check (char_length(city) <= 40),
  station text not null check (char_length(station) <= 20),
  created_at timestamptz not null default now(),
  primary key (user_id, city, station)
);

create table public.preferences (
  user_id uuid primary key references auth.users (id) on delete cascade default auth.uid(),
  language text check (language in ('fr', 'en', 'es', 'nl', 'de')),
  city text check (char_length(city) <= 40),
  updated_at timestamptz not null default now()
);

create table public.reservations (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  city text not null check (char_length(city) <= 40),
  station text not null check (char_length(station) <= 120),
  started_at timestamptz not null default now()
);
create index reservations_user_started on public.reservations (user_id, started_at desc);

alter table public.favorites enable row level security;
alter table public.preferences enable row level security;
alter table public.reservations enable row level security;

create policy "own favorites" on public.favorites
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "own preferences" on public.preferences
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- The history is written once and read back; it goes away with the account.
create policy "read own reservations" on public.reservations
  for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "add own reservations" on public.reservations
  for insert to authenticated
  with check ((select auth.uid()) = user_id);
