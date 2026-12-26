-- Security hardening from the 2026-12-26 production audit.
-- Each finding below was independently verified against the live schema before
-- this migration was written. All changes are reversible (see the ROLLBACK
-- notes at the end). No table is dropped, no row is deleted, RLS stays on, and
-- no payment/Stripe functionality is activated.
--
-- Findings addressed (A, B, E, F, G from the audit). C (listing-publication
-- moderation workflow) and D (re-verification on material provider changes) are
-- deliberately NOT included here: they require a product decision on the status
-- taxonomy plus coordinated frontend changes, and are tracked separately.

-- ─────────────────────────────────────────────────────────────────────────────
-- A + E: provider-protection trigger.
--   A  Business owners must never set their own Stripe/payout eligibility or
--      edit internal admin notes. These are frozen for non-admins (forced to
--      defaults on INSERT, to the prior value on UPDATE). Admins are unaffected,
--      so admin.ts verification/notes still work.
--   E  A provider may only be created by an account whose profile.account_type
--      is 'business'. Admins bypass this (they manage curated providers).
-- The existing owner_id / status / verified_* protection and the 10-per-account
-- limit are preserved exactly.
-- ─────────────────────────────────────────────────────────────────────────────
create or replace function public.protect_provider_verification()
returns trigger
language plpgsql
security definer
set search_path to ''
as $function$
declare
  admin boolean := public.is_admin();
begin
  if tg_op = 'INSERT' then
    if not admin then
      if not exists (
        select 1 from public.profiles pr
        where pr.id = auth.uid() and pr.account_type = 'business'
      ) then
        raise exception 'only business accounts can create a provider listing'
          using errcode = 'check_violation';
      end if;
      new.owner_id          := auth.uid();
      new.status            := 'pending';
      new.verified_at       := null;
      new.verified_by       := null;
      new.stripe_account_id := null;
      new.charges_enabled   := false;
      new.payouts_enabled   := false;
      new.notes             := null;
      if (select count(*) from public.providers p where p.owner_id = auth.uid()) >= 10 then
        raise exception 'listing limit reached (max 10 per account)' using errcode = 'check_violation';
      end if;
    end if;
    return new;
  end if;

  -- UPDATE
  if not admin then
    new.owner_id          := old.owner_id;
    new.status            := old.status;
    new.verified_at       := old.verified_at;
    new.verified_by       := old.verified_by;
    new.stripe_account_id := old.stripe_account_id;
    new.charges_enabled   := old.charges_enabled;
    new.payouts_enabled   := old.payouts_enabled;
    new.notes             := old.notes;
  elsif new.status = 'verified' and old.status is distinct from 'verified' then
    new.verified_at := coalesce(new.verified_at, now()::date);
    new.verified_by := coalesce(new.verified_by, auth.uid());
  end if;
  new.updated_at := now();
  return new;
end;
$function$;

-- ─────────────────────────────────────────────────────────────────────────────
-- B: anonymous (public) visitors must not read private provider columns.
-- The grant was table-wide, so a column REVOKE alone would not take effect;
-- revoke the table grant and re-grant only the public-safe columns. Row access
-- is still gated by the providers_public_verified RLS policy (status='verified').
-- Private columns removed from anon: owner_id, verified_by, stripe_account_id,
-- charges_enabled, payouts_enabled, notes. (authenticated keeps full SELECT, so
-- owner/admin dashboards that select('*') are unaffected.)
-- ─────────────────────────────────────────────────────────────────────────────
revoke select on public.providers from anon;
grant select (
  id, name, type, website, phone, email, whatsapp, maps_url,
  license_no, license_authority, source_url, status, verified_at,
  booking_requests_enabled, created_at, updated_at
) on public.providers to anon;

-- ─────────────────────────────────────────────────────────────────────────────
-- F: anonymous visitors must not read the reviewer's identity. Private columns
-- removed from anon: traveler_id, order_id. Public reviews still show body,
-- rating, and which listing/provider they belong to. (authenticated keeps full
-- SELECT via its table grant.)
-- ─────────────────────────────────────────────────────────────────────────────
revoke select on public.reviews from anon;
grant select (
  id, listing_id, provider_id, rating, body, status, created_at
) on public.reviews to anon;

-- ─────────────────────────────────────────────────────────────────────────────
-- G: seats_booked is reservation state owned by the server-side booking flow
-- (request_provider_booking / decide_provider_booking run SECURITY DEFINER and
-- bypass column grants). Clients already never send it; this makes it impossible
-- to seed a fake booked count on INSERT. authenticated already lacked UPDATE on
-- seats_booked, so this closes the only remaining write path.
-- ─────────────────────────────────────────────────────────────────────────────
revoke insert on public.listing_departures from authenticated;
grant insert (
  id, listing_id, starts_on, ends_on, price_cents, seats_total, status, created_at
) on public.listing_departures to authenticated;

-- Ensure PostgREST picks up the new column privileges immediately.
notify pgrst, 'reload schema';

-- ─────────────────────────────────────────────────────────────────────────────
-- ROLLBACK (manual):
--   grant select  on public.providers          to anon;            -- B
--   grant select  on public.reviews            to anon;            -- F
--   grant insert  on public.listing_departures to authenticated;   -- G
--   -- A + E: restore the pre-audit function body (owner_id/status/verified_* only).
-- ─────────────────────────────────────────────────────────────────────────────
