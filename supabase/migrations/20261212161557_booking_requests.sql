-- Provider-confirmed bookings. Providers check and reserve inventory in their own system.
alter table public.providers add column booking_requests_enabled boolean not null default false;

-- Administrators map curated listing slugs to provider accounts. Each event row
-- represents a single published occurrence, with its start time stored as an instant.
create table public.booking_listing_links (
  kind text not null check (kind in ('hotel', 'activity', 'agency', 'event')),
  slug text not null check (slug ~ '^[a-z0-9-]{1,100}$'),
  title text not null check (char_length(btrim(title)) between 1 and 180),
  provider_id uuid not null references public.providers(id) on delete cascade,
  event_start timestamptz,
  official_url text check (official_url ~ '^https://[^[:space:]]+$'),
  primary key (kind, slug),
  check ((kind = 'event' and event_start is not null and official_url is not null)
      or (kind <> 'event' and event_start is null and official_url is null))
);

create index booking_listing_links_provider_idx on public.booking_listing_links (provider_id);
alter table public.booking_listing_links enable row level security;
revoke all on public.booking_listing_links from public, anon, authenticated;
grant select, insert, update, delete on public.booking_listing_links to authenticated;
create policy booking_listing_links_admin on public.booking_listing_links
  for all to authenticated using ((select public.is_admin()))
  with check ((select public.is_admin()));

create table public.booking_requests (
  id uuid primary key default gen_random_uuid(),
  request_key uuid not null,
  traveler_id uuid not null references auth.users(id) on delete cascade,
  provider_id uuid not null references public.providers(id),
  provider_name text not null,
  listing_kind text not null,
  listing_slug text not null,
  listing_title text not null,
  event_start timestamptz,
  guest_email text not null,
  start_date date not null,
  end_date date,
  guests integer not null check (guests between 1 and 50),
  details text not null check (char_length(details) between 1 and 500),
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'declined', 'cancelled')),
  reservation_reference text check (char_length(reservation_reference) between 1 and 120),
  agreed_price text check (char_length(agreed_price) between 1 and 120),
  cancellation_terms text check (char_length(cancellation_terms) between 1 and 500),
  decided_at timestamptz,
  created_at timestamptz not null default now(),
  unique (traveler_id, request_key),
  check (end_date is null or end_date > start_date)
);

create index booking_requests_provider_idx on public.booking_requests (provider_id, created_at desc);
alter table public.booking_requests enable row level security;
revoke all on public.booking_requests from public, anon, authenticated;
grant select on public.booking_requests to authenticated;

create policy booking_requests_read on public.booking_requests
  for select to authenticated using (
    traveler_id = (select auth.uid())
    or exists (select 1 from public.providers p
      where p.id = provider_id and p.owner_id = (select auth.uid()))
  );

create function public.list_booking_listings()
returns table (
  kind text, slug text, title text, provider_name text,
  event_start timestamptz, official_url text, accepts_requests boolean
)
language sql stable security definer set search_path = ''
as $$
  select l.kind, l.slug, l.title, p.name, l.event_start, l.official_url,
    p.owner_id is not null and p.booking_requests_enabled
  from public.booking_listing_links l
  join public.providers p on p.id = l.provider_id
  where p.status = 'verified'
    and (
      (l.kind = 'hotel' and p.type = 'hotel')
      or (l.kind = 'agency' and p.type = 'agency')
      or (l.kind in ('activity', 'event') and p.type in ('activity', 'tour', 'agency'))
    )
    and (l.event_start is null or l.event_start > now())
  order by l.event_start nulls last, l.title;
$$;

create function public.request_provider_booking(
  p_request_key uuid, p_kind text, p_slug text, p_start_date date, p_end_date date,
  p_guests integer, p_details text, p_consent boolean
)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  traveler uuid := auth.uid();
  guest_email text := auth.jwt() ->> 'email';
  listing public.booking_listing_links%rowtype;
  provider public.providers%rowtype;
  booking_id uuid;
  start_date date;
  today date := (now() at time zone 'Asia/Kathmandu')::date;
begin
  if traveler is null or nullif(guest_email, '') is null then
    raise exception 'sign_in_required';
  end if;

  select b.id into booking_id from public.booking_requests b
  where b.traveler_id = traveler and b.request_key = p_request_key;
  if found then return booking_id; end if;

  select l.* into listing from public.booking_listing_links l
  where l.kind = p_kind and l.slug = p_slug
  for share;
  if not found or (listing.event_start is not null and listing.event_start <= now()) then
    raise exception 'provider_unavailable';
  end if;

  select p.* into provider from public.providers p
  where p.id = listing.provider_id and p.status = 'verified' and p.owner_id is not null
    and p.booking_requests_enabled
    and (
      (p_kind = 'hotel' and p.type = 'hotel')
      or (p_kind = 'agency' and p.type = 'agency')
      or (p_kind in ('activity', 'event') and p.type in ('activity', 'tour', 'agency'))
    )
  for share;
  if not found then raise exception 'provider_unavailable'; end if;

  start_date := case when p_kind = 'event'
    then (listing.event_start at time zone 'Asia/Kathmandu')::date
    else p_start_date end;

  if p_consent is distinct from true or p_request_key is null or start_date is null or start_date < today
    or (p_kind = 'hotel' and (p_end_date is null or p_end_date <= start_date))
    or (p_kind <> 'hotel' and p_end_date is not null)
    or p_guests is null or p_guests not between 1 and 50
    or char_length(coalesce(btrim(p_details), '')) > 500
  then raise exception 'invalid_request'; end if;

  insert into public.booking_requests (
    request_key, traveler_id, provider_id, provider_name, listing_kind, listing_slug, listing_title,
    event_start, guest_email, start_date, end_date, guests, details
  ) values (
    p_request_key, traveler, provider.id, provider.name, listing.kind, listing.slug, listing.title,
    listing.event_start, guest_email, start_date, p_end_date, p_guests, coalesce(nullif(btrim(p_details), ''), '—')
  ) on conflict (traveler_id, request_key) do nothing returning id into booking_id;

  if booking_id is null then
    select b.id into booking_id from public.booking_requests b
    where b.traveler_id = traveler and b.request_key = p_request_key;
  end if;
  return booking_id;
end;
$$;

create function public.decide_provider_booking(p_id uuid, p_status text, p_reference text default null,
  p_price text default null, p_terms text default null)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  actor uuid := auth.uid();
begin
  if actor is null or p_status is null or p_status not in ('confirmed', 'declined', 'cancelled') then
    raise exception 'invalid_decision';
  end if;

  if p_status = 'confirmed' and (
    char_length(coalesce(btrim(p_reference), '')) not between 1 and 120
    or char_length(coalesce(btrim(p_price), '')) not between 1 and 120
    or char_length(coalesce(btrim(p_terms), '')) not between 1 and 500
  ) then raise exception 'confirmation_required'; end if;

  update public.booking_requests b
  set status = p_status, decided_at = now(),
      reservation_reference = case when p_status = 'confirmed' then btrim(p_reference) end,
      agreed_price = case when p_status = 'confirmed' then btrim(p_price) end,
      cancellation_terms = case when p_status = 'confirmed' then btrim(p_terms) end
  where b.id = p_id and b.status = 'pending' and (
    (p_status = 'cancelled' and b.traveler_id = actor)
    or (
      p_status in ('confirmed', 'declined')
      and (p_status = 'declined' or (
        b.start_date >= (now() at time zone 'Asia/Kathmandu')::date
        and (b.event_start is null or b.event_start > now())
      ))
      and exists (select 1 from public.providers p where p.id = b.provider_id
        and p.owner_id = actor and p.status = 'verified' for share)
    )
  );
  if not found then raise exception 'request_unavailable'; end if;
end;
$$;

revoke all on function public.list_booking_listings() from public, anon, authenticated;
grant execute on function public.list_booking_listings() to anon, authenticated;
revoke all on function public.request_provider_booking(uuid, text, text, date, date, integer, text, boolean) from public, anon, authenticated;
grant execute on function public.request_provider_booking(uuid, text, text, date, date, integer, text, boolean) to authenticated;
revoke all on function public.decide_provider_booking(uuid, text, text, text, text) from public, anon, authenticated;
grant execute on function public.decide_provider_booking(uuid, text, text, text, text) to authenticated;
