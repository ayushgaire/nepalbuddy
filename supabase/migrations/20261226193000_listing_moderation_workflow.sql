-- Finding C: six-state listing moderation workflow + confidential moderation store.
--
-- Resolves two review concerns:
--   (1) Owners cannot self-publish, cannot write review metadata, and cannot
--       bypass moderation by editing a published listing — a material edit to a
--       live listing sends it back to 'submitted', so the public copy can never
--       change without re-approval.
--   (2) Moderation notes and the reviewing admin's id live in a SEPARATE table
--       readable only by the listing's owner or an admin — never by unrelated
--       authenticated users and never by the public.
--
-- Non-destructive: no table/column/record dropped. The only DROPs are a CHECK
-- constraint (replaced by a superset) and `... if exists` trigger/policy guards
-- (no-ops today). 0 listing rows exist. Runs atomically in one transaction.

-- 1. Expand the status set (superset of draft/published/archived).
alter table public.listings drop constraint if exists listings_status_check;
alter table public.listings add constraint listings_status_check
  check (status = any (array[
    'draft','submitted','changes_requested','published','rejected','archived'
  ]));

-- 2. Status-transition guard on listings.
create or replace function public.protect_listing_moderation()
returns trigger
language plpgsql
security definer
set search_path to ''
as $function$
declare
  admin boolean := public.is_admin();
begin
  if tg_op = 'INSERT' then
    if not admin and new.status not in ('draft','submitted') then
      new.status := 'draft';
    end if;
    return new;
  end if;

  -- UPDATE
  if not admin then
    -- owners may move only among draft / submitted / archived
    if new.status is distinct from old.status
       and new.status not in ('draft','submitted','archived') then
      raise exception 'only an administrator can set a listing to %', new.status
        using errcode = 'check_violation';
    end if;
    -- a material edit to a live (published) listing re-enters moderation
    if old.status = 'published' and new.status = 'published' and (
         new.title           is distinct from old.title
      or new.summary         is distinct from old.summary
      or new.description     is distinct from old.description
      or new.location        is distinct from old.location
      or new.type            is distinct from old.type
      or new.slug            is distinct from old.slug
      or new.duration_days   is distinct from old.duration_days
      or new.max_guests      is distinct from old.max_guests
      or new.currency        is distinct from old.currency
      or new.base_price_cents is distinct from old.base_price_cents
      or new.pricing_unit    is distinct from old.pricing_unit
      or new.cover_url       is distinct from old.cover_url
    ) then
      new.status := 'submitted';
    end if;
  end if;
  return new;
end;
$function$;

drop trigger if exists protect_listing_moderation on public.listings;
create trigger protect_listing_moderation
  before insert or update on public.listings
  for each row execute function public.protect_listing_moderation();

-- 3. Confidential moderation store — isolated from the public / other-owner read path.
create table if not exists public.listing_moderation (
  listing_id  uuid primary key references public.listings(id) on delete cascade,
  review_note text check (review_note is null or char_length(review_note) <= 2000),
  reviewed_at timestamptz not null default now(),
  reviewed_by uuid references public.profiles(id) on delete set null,
  updated_at  timestamptz not null default now()
);
alter table public.listing_moderation enable row level security;

-- the listing's owner may read only their own moderation record (to see the reason)
drop policy if exists listing_moderation_owner_read on public.listing_moderation;
create policy listing_moderation_owner_read on public.listing_moderation
  for select to authenticated
  using (exists (
    select 1 from public.listings l
    join public.providers p on p.id = l.provider_id
    where l.id = listing_moderation.listing_id
      and p.owner_id = (select auth.uid())
  ));

-- admins read and write everything
drop policy if exists listing_moderation_admin_all on public.listing_moderation;
create policy listing_moderation_admin_all on public.listing_moderation
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- authenticated may SELECT/INSERT/UPDATE (rows gated by the policies above); anon has NO grant.
grant select, insert, update on public.listing_moderation to authenticated;

-- stamp the acting admin + timestamps server-side so reviewer id cannot be forged
create or replace function public.stamp_listing_moderation()
returns trigger
language plpgsql
security definer
set search_path to ''
as $function$
begin
  new.reviewed_by := auth.uid();
  new.reviewed_at := now();
  new.updated_at  := now();
  return new;
end;
$function$;

drop trigger if exists stamp_listing_moderation on public.listing_moderation;
create trigger stamp_listing_moderation
  before insert or update on public.listing_moderation
  for each row execute function public.stamp_listing_moderation();

-- 4. Atomic admin decision: the status change and the moderation note are
--    written in ONE transaction. The admin check is inside the function, which
--    runs SECURITY DEFINER (bypasses RLS) — so it must gate on is_admin() itself.
--    auth.uid() still resolves to the caller under SECURITY DEFINER, so the
--    protect_/stamp_ triggers see the real admin.
create or replace function public.moderate_listing(
  p_listing_id uuid,
  p_status     text,
  p_note       text default null
)
returns void
language plpgsql
security definer
set search_path to ''
as $function$
begin
  if not public.is_admin() then
    raise exception 'only an administrator can moderate listings' using errcode = '42501';
  end if;
  if p_status not in ('published','rejected','changes_requested','archived') then
    raise exception 'invalid moderation status: %', p_status using errcode = 'check_violation';
  end if;

  update public.listings set status = p_status where id = p_listing_id;
  if not found then
    raise exception 'listing % not found', p_listing_id;
  end if;

  insert into public.listing_moderation (listing_id, review_note)
  values (p_listing_id, p_note)
  on conflict (listing_id) do update set review_note = excluded.review_note;
end;
$function$;

-- Lock the RPC down to signed-in callers; the body still enforces admin-only.
revoke all on function public.moderate_listing(uuid, text, text) from public;
revoke all on function public.moderate_listing(uuid, text, text) from anon;
grant execute on function public.moderate_listing(uuid, text, text) to authenticated;

notify pgrst, 'reload schema';

-- ROLLBACK (manual):
--   drop function public.moderate_listing(uuid, text, text);
--   drop table public.listing_moderation;                       -- removes store + policies
--   drop function public.stamp_listing_moderation();
--   drop trigger protect_listing_moderation on public.listings;
--   drop function public.protect_listing_moderation();
--   -- normalise new-only statuses first, or the narrower constraint re-add fails:
--   update public.listings set status='draft'
--     where status in ('submitted','changes_requested','rejected');
--   alter table public.listings drop constraint listings_status_check;
--   alter table public.listings add constraint listings_status_check
--     check (status = any (array['draft','published','archived']));
