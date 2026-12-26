-- Admin-curated, multi-source events. Honesty rule: every event carries a real
-- source (name + url); dates default to "indicative" so the UI can say
-- "confirm locally". Businesses/travelers may SUBMIT events (land as 'pending');
-- only admins publish. Verification fields are protected by a trigger, never
-- trusted from the client. Mirrors the providers verification pattern.

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{3,120}$'),
  title text not null check (char_length(btrim(title)) between 3 and 180),
  summary text check (char_length(summary) <= 300),
  description text check (char_length(description) <= 8000),
  category text not null default 'festival'
    check (category in ('festival','religious','cultural','music','sport','food','trekking','other')),
  location text check (char_length(location) <= 180),
  starts_on date not null,
  ends_on date,
  dates_indicative boolean not null default true,
  source_name text not null check (char_length(btrim(source_name)) between 1 and 180),
  source_url text not null check (source_url ~ '^https://[^[:space:]]+$'),
  cover_url text check (cover_url ~ '^https://[^[:space:]]+$'),
  status text not null default 'pending'
    check (status in ('pending','published','rejected','archived')),
  submitted_by uuid references auth.users(id) on delete set null,
  verified_by uuid references auth.users(id) on delete set null,
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_on is null or ends_on >= starts_on)
);
create index if not exists events_public_idx on public.events (status, starts_on);
create index if not exists events_submitter_idx on public.events (submitted_by);

-- Protect curation/verification: non-admins submit as pending and can never set
-- status or verification; admins stamp the verifier on publish. Bumps updated_at.
create or replace function public.protect_event_curation()
returns trigger language plpgsql security definer set search_path = '' as $$
declare admin boolean := public.is_admin();
begin
  if tg_op = 'INSERT' then
    if not admin then
      new.submitted_by := auth.uid();
      new.status       := 'pending';
      new.verified_by  := null;
      new.verified_at  := null;
    end if;
    new.updated_at := now();
    return new;
  end if;
  -- UPDATE
  if not admin then
    new.status       := old.status;
    new.submitted_by := old.submitted_by;
    new.verified_by  := old.verified_by;
    new.verified_at  := old.verified_at;
  elsif new.status = 'published' and old.status is distinct from 'published' then
    new.verified_at := coalesce(new.verified_at, now());
    new.verified_by := coalesce(new.verified_by, auth.uid());
  end if;
  new.updated_at := now();
  return new;
end; $$;
revoke all on function public.protect_event_curation() from public, anon, authenticated;
drop trigger if exists protect_event_curation on public.events;
create trigger protect_event_curation before insert or update on public.events
  for each row execute function public.protect_event_curation();

alter table public.events enable row level security;
revoke all on public.events from public, anon, authenticated;
grant select on public.events to anon, authenticated;
grant insert, update, delete on public.events to authenticated;

-- Public sees only published events.
create policy events_public_read on public.events
  for select to anon, authenticated
  using (status = 'published');

-- Submitters see, edit, and remove their own still-pending submissions.
create policy events_submitter_read on public.events
  for select to authenticated
  using (submitted_by = (select auth.uid()));

create policy events_submitter_insert on public.events
  for insert to authenticated
  with check (submitted_by = (select auth.uid()));

create policy events_submitter_update on public.events
  for update to authenticated
  using (submitted_by = (select auth.uid()) and status = 'pending')
  with check (submitted_by = (select auth.uid()));

create policy events_submitter_delete on public.events
  for delete to authenticated
  using (submitted_by = (select auth.uid()) and status = 'pending');

-- Admins manage everything (publish, reject, edit, remove).
create policy events_admin_all on public.events
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
