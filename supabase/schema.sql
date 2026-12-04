-- NepalBuddy — Supabase schema
-- Run this in the Supabase SQL editor (or via the CLI) once you create a project.
-- Then put the project URL + anon key in .env.local to switch on auth & sync.

-- ── Saved destinations (wishlist synced to the account) ──────────────────────
create table if not exists public.saved_destinations (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  slug        text not null,
  created_at  timestamptz not null default now(),
  unique (user_id, slug)
);

alter table public.saved_destinations enable row level security;

create policy "own saved: select" on public.saved_destinations
  for select using (auth.uid() = user_id);
create policy "own saved: insert" on public.saved_destinations
  for insert with check (auth.uid() = user_id);
create policy "own saved: delete" on public.saved_destinations
  for delete using (auth.uid() = user_id);

-- ── Booking requests (from the destination page / booking modal) ─────────────
create table if not exists public.booking_requests (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid references auth.users (id) on delete set null,
  destination  text not null,
  name         text not null,
  email        text not null,
  travel_date  date,
  party_size   int,
  message      text,
  status       text not null default 'new',
  created_at   timestamptz not null default now()
);

alter table public.booking_requests enable row level security;

-- Anyone (including anonymous visitors) may submit an enquiry…
create policy "anyone: submit booking" on public.booking_requests
  for insert with check (true);

-- …but only the signed-in author can read their own back.
create policy "own bookings: select" on public.booking_requests
  for select using (auth.uid() = user_id);

-- ── Trip plans (optional: persist the planner itinerary) ─────────────────────
create table if not exists public.trip_plans (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  title       text not null default 'My Nepal trip',
  slugs       text[] not null default '{}',
  start_date  date,
  party_size  int default 2,
  updated_at  timestamptz not null default now()
);

alter table public.trip_plans enable row level security;

create policy "own plans: all" on public.trip_plans
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
