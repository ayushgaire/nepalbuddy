-- NepalBuddy application tables: saved items, trips + itinerary, providers, inquiries.

-- ── Saved items (account-synced wishlist across destinations/hotels/activities)
create table if not exists public.saved_items (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  kind        text not null check (kind in ('destination','hotel','activity')),
  slug        text not null,
  created_at  timestamptz not null default now(),
  unique (user_id, kind, slug)
);
alter table public.saved_items enable row level security;
create index saved_items_user_idx on public.saved_items (user_id);

create policy "saved_items_owner_all" on public.saved_items
  for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ── Trips + itinerary items
create table if not exists public.trips (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  title       text not null default 'My Nepal trip',
  start_date  date,
  party_size  int not null default 2 check (party_size between 1 and 50),
  notes       text,
  share_token uuid unique,                 -- reserved for future public sharing
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
alter table public.trips enable row level security;
create index trips_user_idx on public.trips (user_id);
create trigger trips_set_updated_at before update on public.trips
  for each row execute function public.set_updated_at();

create policy "trips_owner_all" on public.trips
  for all to authenticated
  using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id);

create table if not exists public.trip_items (
  id          uuid primary key default gen_random_uuid(),
  trip_id     uuid not null references public.trips(id) on delete cascade,
  kind        text not null check (kind in ('destination','hotel','activity')),
  slug        text not null,
  day_index   int,                          -- null = unscheduled bucket
  position    int not null default 0,
  notes       text,
  created_at  timestamptz not null default now()
);
alter table public.trip_items enable row level security;
create index trip_items_trip_idx on public.trip_items (trip_id);

-- itinerary rows inherit access from their parent trip
create policy "trip_items_via_trip" on public.trip_items
  for all to authenticated
  using (exists (select 1 from public.trips t
                 where t.id = trip_id and (t.user_id = auth.uid() or public.is_admin())))
  with check (exists (select 1 from public.trips t
                      where t.id = trip_id and t.user_id = auth.uid()));

-- ── Providers: honest registry. Nothing is public until an admin marks it
--    'verified'; source_url + verified_at record where/when it was checked.
create table if not exists public.providers (
  id                uuid primary key default gen_random_uuid(),
  name              text not null,
  type              text not null check (type in ('agency','hotel','activity','tour','transport')),
  website           text,
  phone             text,
  email             text,
  whatsapp          text,
  maps_url          text,
  license_no        text,
  license_authority text,          -- e.g. TAAN, Nepal Tourism Board, Hotel Association Nepal
  source_url        text,          -- where the contact / licence was read
  verified_at       date,          -- when a human verified it
  verified_by       uuid references auth.users(id) on delete set null,
  status            text not null default 'pending' check (status in ('pending','verified','rejected')),
  notes             text,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
alter table public.providers enable row level security;
create index providers_status_idx on public.providers (status);
create trigger providers_set_updated_at before update on public.providers
  for each row execute function public.set_updated_at();

-- anyone may read only verified providers; admins manage everything
create policy "providers_public_verified" on public.providers
  for select to anon, authenticated using (status = 'verified' or public.is_admin());
create policy "providers_admin_write" on public.providers
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ── Inquiries: booking/quote requests. Auto-assigned reference. Consent required.
create or replace function public.set_inquiry_reference()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.reference is null or new.reference = '' then
    new.reference := 'NB-' || to_char(now(),'YYMMDD') || '-' ||
      upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6));
  end if;
  return new;
end;
$$;

create table if not exists public.inquiries (
  id            uuid primary key default gen_random_uuid(),
  reference     text not null unique,
  user_id       uuid references auth.users(id) on delete set null,
  provider_id   uuid references public.providers(id) on delete set null,
  subject_kind  text check (subject_kind in ('destination','hotel','activity','tour','general')),
  subject_slug  text,
  subject_label text,
  name          text not null,
  email         text not null,
  phone         text,
  travel_date   date,
  party_size    int check (party_size between 1 and 50),
  message       text,
  consent       boolean not null default false,
  status        text not null default 'new' check (status in ('new','acknowledged','sent','responded','closed')),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
alter table public.inquiries enable row level security;
create index inquiries_user_idx on public.inquiries (user_id);
create index inquiries_status_idx on public.inquiries (status);

create trigger inquiries_set_reference before insert on public.inquiries
  for each row execute function public.set_inquiry_reference();
create trigger inquiries_set_updated_at before update on public.inquiries
  for each row execute function public.set_updated_at();

-- anyone may submit (consent must be true); submitter or admin may read;
-- only admins change status.
create policy "inquiries_insert_with_consent" on public.inquiries
  for insert to anon, authenticated with check (consent = true);
create policy "inquiries_select_own_or_admin" on public.inquiries
  for select to authenticated using (auth.uid() = user_id or public.is_admin());
create policy "inquiries_admin_update" on public.inquiries
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
;
