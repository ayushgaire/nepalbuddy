-- Marketplace foundation: bookable listings + dated availability owned by
-- verified providers, plus provider payment-readiness and platform commission.
-- Builds on public.providers (owner_id + status verification) and reuses
-- public.is_admin(). Orders/payments (Stripe Connect) arrive in a later
-- migration; these columns make the provider record payment-ready.
-- seats_booked is reserved for the server-side booking flow: never granted to clients.

-- 1) Provider payment-readiness (Stripe Connect express accounts).
alter table public.providers
  add column if not exists stripe_account_id text,
  add column if not exists charges_enabled boolean not null default false,
  add column if not exists payouts_enabled boolean not null default false;

-- 2) Listings: a real, priced, bookable product owned by a provider.
create table if not exists public.listings (
  id uuid primary key default gen_random_uuid(),
  provider_id uuid not null references public.providers(id) on delete cascade,
  type text not null check (type in ('tour','trek','activity','stay','transport','experience')),
  slug text not null check (slug ~ '^[a-z0-9-]{3,120}$'),
  title text not null check (char_length(btrim(title)) between 3 and 180),
  summary text check (char_length(summary) <= 300),
  description text check (char_length(description) <= 8000),
  location text check (char_length(location) <= 180),
  duration_days integer check (duration_days between 1 and 60),
  max_guests integer not null default 12 check (max_guests between 1 and 200),
  currency text not null default 'USD' check (currency in ('USD','NPR','EUR','GBP','AUD')),
  base_price_cents integer not null check (base_price_cents between 0 and 100000000),
  pricing_unit text not null default 'per_person' check (pricing_unit in ('per_person','per_group','per_night')),
  cover_url text check (cover_url ~ '^https://[^[:space:]]+$'),
  status text not null default 'draft' check (status in ('draft','published','archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (provider_id, slug)
);
create index if not exists listings_provider_idx on public.listings (provider_id);
create index if not exists listings_public_idx on public.listings (status, type);

-- 3) Departures: dated, priced inventory for a listing. seats_booked is managed
--    only by the server-side booking flow, never by clients.
create table if not exists public.listing_departures (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  starts_on date not null,
  ends_on date,
  price_cents integer check (price_cents between 0 and 100000000),
  seats_total integer not null check (seats_total between 1 and 500),
  seats_booked integer not null default 0 check (seats_booked >= 0),
  status text not null default 'open' check (status in ('open','closed','cancelled')),
  created_at timestamptz not null default now(),
  check (ends_on is null or ends_on >= starts_on),
  check (seats_booked <= seats_total)
);
create index if not exists listing_departures_listing_idx on public.listing_departures (listing_id, starts_on);

-- 4) updated_at touch for listings.
create or replace function public.touch_listing_updated_at()
returns trigger language plpgsql security definer set search_path = '' as $$
begin new.updated_at := now(); return new; end; $$;
revoke all on function public.touch_listing_updated_at() from public, anon, authenticated;
drop trigger if exists touch_listings_updated_at on public.listings;
create trigger touch_listings_updated_at before update on public.listings
  for each row execute function public.touch_listing_updated_at();

-- 5) Platform settings: single-row commission config (public read, admin write).
create table if not exists public.platform_settings (
  id boolean primary key default true check (id),
  commission_bps integer not null default 1000 check (commission_bps between 0 and 5000),
  updated_at timestamptz not null default now()
);
insert into public.platform_settings (id) values (true) on conflict do nothing;

-- RLS --------------------------------------------------------------------------
alter table public.listings enable row level security;
alter table public.listing_departures enable row level security;
alter table public.platform_settings enable row level security;

-- Listings: public sees published listings of verified providers; owners manage
-- their own (any status); admins manage all.
revoke all on public.listings from public, anon, authenticated;
grant select on public.listings to anon, authenticated;
grant insert, update, delete on public.listings to authenticated;

create policy listings_public_read on public.listings
  for select to anon, authenticated
  using (
    status = 'published'
    and exists (select 1 from public.providers p
      where p.id = listings.provider_id and p.status = 'verified')
  );

create policy listings_owner_read on public.listings
  for select to authenticated
  using (exists (select 1 from public.providers p
    where p.id = listings.provider_id and p.owner_id = (select auth.uid())));

create policy listings_owner_insert on public.listings
  for insert to authenticated
  with check (exists (select 1 from public.providers p
    where p.id = listings.provider_id and p.owner_id = (select auth.uid())));

create policy listings_owner_update on public.listings
  for update to authenticated
  using (exists (select 1 from public.providers p
    where p.id = listings.provider_id and p.owner_id = (select auth.uid())))
  with check (exists (select 1 from public.providers p
    where p.id = listings.provider_id and p.owner_id = (select auth.uid())));

create policy listings_owner_delete on public.listings
  for delete to authenticated
  using (exists (select 1 from public.providers p
    where p.id = listings.provider_id and p.owner_id = (select auth.uid())));

create policy listings_admin_all on public.listings
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- Departures: public sees departures of publicly-visible listings; owners manage
-- their own listing's departures EXCEPT seats_booked (column grant); admins all.
revoke all on public.listing_departures from public, anon, authenticated;
grant select on public.listing_departures to anon, authenticated;
grant insert, delete on public.listing_departures to authenticated;
grant update (starts_on, ends_on, price_cents, seats_total, status) on public.listing_departures to authenticated;

create policy departures_public_read on public.listing_departures
  for select to anon, authenticated
  using (exists (
    select 1 from public.listings l join public.providers p on p.id = l.provider_id
    where l.id = listing_departures.listing_id
      and l.status = 'published' and p.status = 'verified'
  ));

create policy departures_owner_all on public.listing_departures
  for all to authenticated
  using (exists (
    select 1 from public.listings l join public.providers p on p.id = l.provider_id
    where l.id = listing_departures.listing_id and p.owner_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.listings l join public.providers p on p.id = l.provider_id
    where l.id = listing_departures.listing_id and p.owner_id = (select auth.uid())
  ));

create policy departures_admin_all on public.listing_departures
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- Platform settings: anyone may read the commission; only admins may change it.
revoke all on public.platform_settings from public, anon, authenticated;
grant select on public.platform_settings to anon, authenticated;
create policy platform_settings_read on public.platform_settings
  for select to anon, authenticated using (true);
create policy platform_settings_admin_write on public.platform_settings
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
