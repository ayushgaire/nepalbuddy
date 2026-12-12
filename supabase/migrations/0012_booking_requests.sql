-- Provider-confirmed bookings. Providers check and reserve inventory in their own system.
alter table public.providers add column booking_requests_enabled boolean not null default false;

create table public.booking_requests (
  id uuid primary key default gen_random_uuid(),
  request_key uuid not null,
  traveler_id uuid not null references auth.users(id) on delete cascade,
  provider_id uuid not null references public.providers(id),
  provider_name text not null,
  guest_email text not null,
  start_date date not null,
  end_date date,
  guests integer not null check (guests between 1 and 50),
  details text not null check (char_length(details) between 1 and 500),
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'declined', 'cancelled')),
  confirmation_details text check (char_length(confirmation_details) between 1 and 500),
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

create function public.list_bookable_providers(p_types text[])
returns table (id uuid, name text, type text)
language sql stable security definer set search_path = ''
as $$
  select p.id, p.name, p.type from public.providers p
  where p.status = 'verified' and p.owner_id is not null and p.booking_requests_enabled and p.type = any(p_types)
  order by p.name, p.id;
$$;

create function public.request_provider_booking(
  p_request_key uuid, p_provider_id uuid, p_start_date date, p_end_date date,
  p_guests integer, p_details text, p_consent boolean
)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  traveler uuid := auth.uid();
  guest_email text := auth.jwt() ->> 'email';
  provider public.providers%rowtype;
  booking_id uuid;
  today date := (now() at time zone 'Asia/Kathmandu')::date;
begin
  if traveler is null or nullif(guest_email, '') is null then
    raise exception 'sign_in_required';
  end if;

  select b.id into booking_id from public.booking_requests b
  where b.traveler_id = traveler and b.request_key = p_request_key;
  if found then return booking_id; end if;

  select p.* into provider from public.providers p
  where p.id = p_provider_id and p.status = 'verified' and p.owner_id is not null and p.booking_requests_enabled
    and p.type in ('hotel', 'agency', 'activity', 'tour')
  for share;
  if not found then raise exception 'provider_unavailable'; end if;

  if p_consent is distinct from true or p_request_key is null or p_start_date is null or p_start_date < today
    or (provider.type = 'hotel' and p_end_date is null)
    or (p_end_date is not null and p_end_date <= p_start_date)
    or p_guests is null or p_guests not between 1 and 50
    or p_details is null or char_length(btrim(p_details)) not between 1 and 500
  then raise exception 'invalid_request'; end if;

  insert into public.booking_requests (
    request_key, traveler_id, provider_id, provider_name, guest_email, start_date, end_date, guests, details
  ) values (
    p_request_key, traveler, provider.id, provider.name, guest_email, p_start_date, p_end_date, p_guests, btrim(p_details)
  ) on conflict (traveler_id, request_key) do nothing returning id into booking_id;

  if booking_id is null then
    select b.id into booking_id from public.booking_requests b
    where b.traveler_id = traveler and b.request_key = p_request_key;
  end if;
  return booking_id;
end;
$$;

create function public.decide_provider_booking(p_id uuid, p_status text, p_confirmation_details text default null)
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
    p_confirmation_details is null or char_length(btrim(p_confirmation_details)) not between 1 and 500
  ) then raise exception 'confirmation_required'; end if;

  update public.booking_requests b
  set status = p_status, decided_at = now(),
      confirmation_details = case when p_status = 'confirmed' then btrim(p_confirmation_details) end
  where b.id = p_id and b.status = 'pending' and (
    (p_status = 'cancelled' and b.traveler_id = actor)
    or (
      p_status in ('confirmed', 'declined')
      and (p_status = 'declined' or b.start_date >= (now() at time zone 'Asia/Kathmandu')::date)
      and exists (select 1 from public.providers p where p.id = b.provider_id
        and p.owner_id = actor and p.status = 'verified' for share)
    )
  );
  if not found then raise exception 'request_unavailable'; end if;
end;
$$;

revoke all on function public.list_bookable_providers(text[]) from public, anon, authenticated;
grant execute on function public.list_bookable_providers(text[]) to anon, authenticated;
revoke all on function public.request_provider_booking(uuid, uuid, date, date, integer, text, boolean) from public, anon, authenticated;
grant execute on function public.request_provider_booking(uuid, uuid, date, date, integer, text, boolean) to authenticated;
revoke all on function public.decide_provider_booking(uuid, text, text) from public, anon, authenticated;
grant execute on function public.decide_provider_booking(uuid, text, text) to authenticated;
