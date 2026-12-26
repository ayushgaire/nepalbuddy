-- Orders: the transactional record for a paid booking. Created and updated ONLY
-- by the server-side booking flow (edge function / service role) so amounts,
-- commission, and Stripe references can never be set by a client. Clients read
-- their own orders (traveler) or orders for their provider (owner); admins read all.

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  traveler_id uuid references auth.users(id) on delete set null,
  provider_id uuid not null references public.providers(id) on delete restrict,
  listing_id uuid not null references public.listings(id) on delete restrict,
  departure_id uuid references public.listing_departures(id) on delete restrict,
  guests integer not null check (guests between 1 and 50),
  currency text not null check (currency in ('USD','NPR','EUR','GBP','AUD')),
  amount_total_cents integer not null check (amount_total_cents >= 0),
  commission_cents integer not null default 0 check (commission_cents >= 0),
  provider_payout_cents integer not null default 0 check (provider_payout_cents >= 0),
  status text not null default 'pending'
    check (status in ('pending','paid','confirmed','cancelled','refunded','failed')),
  stripe_checkout_session_id text,
  stripe_payment_intent_id text,
  traveler_email text,
  traveler_note text check (char_length(traveler_note) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (commission_cents + provider_payout_cents <= amount_total_cents)
);
create index if not exists orders_traveler_idx on public.orders (traveler_id, created_at desc);
create index if not exists orders_provider_idx on public.orders (provider_id, created_at desc);

create or replace function public.touch_order_updated_at()
returns trigger language plpgsql security definer set search_path = '' as $$
begin new.updated_at := now(); return new; end; $$;
revoke all on function public.touch_order_updated_at() from public, anon, authenticated;
drop trigger if exists touch_orders_updated_at on public.orders;
create trigger touch_orders_updated_at before update on public.orders
  for each row execute function public.touch_order_updated_at();

alter table public.orders enable row level security;
-- No INSERT/UPDATE/DELETE grants to clients: orders are written only by the
-- service role (edge function). Clients may read their own.
revoke all on public.orders from public, anon, authenticated;
grant select on public.orders to authenticated;

create policy orders_read on public.orders
  for select to authenticated
  using (
    traveler_id = (select auth.uid())
    or exists (select 1 from public.providers p
      where p.id = orders.provider_id and p.owner_id = (select auth.uid()))
    or (select public.is_admin())
  );

-- Reviews: one per order, only from the traveler who holds a paid/confirmed order.
-- Public reads published reviews; admins moderate (hide).
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null unique references public.orders(id) on delete cascade,
  listing_id uuid not null references public.listings(id) on delete cascade,
  provider_id uuid not null references public.providers(id) on delete cascade,
  traveler_id uuid references auth.users(id) on delete set null,
  rating integer not null check (rating between 1 and 5),
  body text check (char_length(body) <= 2000),
  status text not null default 'published' check (status in ('published','hidden')),
  created_at timestamptz not null default now()
);
create index if not exists reviews_listing_idx on public.reviews (listing_id, created_at desc);

alter table public.reviews enable row level security;
revoke all on public.reviews from public, anon, authenticated;
grant select on public.reviews to anon, authenticated;
grant insert on public.reviews to authenticated;

create policy reviews_public_read on public.reviews
  for select to anon, authenticated
  using (status = 'published');

create policy reviews_owner_read on public.reviews
  for select to authenticated
  using (traveler_id = (select auth.uid()));

create policy reviews_traveler_insert on public.reviews
  for insert to authenticated
  with check (
    traveler_id = (select auth.uid())
    and exists (
      select 1 from public.orders o
      where o.id = reviews.order_id
        and o.traveler_id = (select auth.uid())
        and o.listing_id = reviews.listing_id
        and o.provider_id = reviews.provider_id
        and o.status in ('paid','confirmed')
    )
  );

create policy reviews_admin_all on public.reviews
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
