-- Close the authenticated-traveler PII / payment-field leak on public.providers.
--
-- Finding (audit 2026-12-27)
-- -------------------------
-- 20261226230000_restrict_provider_contact_pii_from_anon narrowed the ANON column
-- SELECT grant, but `authenticated` kept the FULL table-level SELECT grant while
-- the providers_public_verified RLS policy (TO anon, authenticated USING
-- status = 'verified') still exposes every verified row. RLS is row-level ONLY, so
-- which columns a role can read is governed by the column grant, not the policy.
-- Result: any signed-in traveler could read every verified provider's contact PII
-- (phone, email, whatsapp), owner identity (owner_id), payment/Stripe status
-- (stripe_account_id, charges_enabled, payouts_enabled) and internal fields
-- (verified_by, notes, source_url) via e.g. /rest/v1/providers?select=*.
--
-- The `authenticated` Postgres role is shared by travelers AND business owners, so
-- a column grant cannot distinguish them. Fix: narrow the shared grant to the same
-- display-safe columns anon gets, and give owners/admins their FULL-column reads
-- through a view whose row access is enforced in its WHERE clause.
--
-- Honest severity: real, moderate-to-high. Unlike the anon leak this exposes the
-- owner identity and payment/Stripe status too, to anyone who signs up (the
-- anon/authenticated keys both ship in the client bundle).
--
-- Non-destructive to data. Reversible (see ROLLBACK note).

-- 1. Narrow the authenticated base-table SELECT grant to display-safe columns
--    (mirrors the anon grant set from 20261226230000).
revoke select on public.providers from authenticated;
grant select (
  id, name, type, website, maps_url,
  license_no, license_authority,
  status, verified_at, booking_requests_enabled,
  created_at, updated_at
) on public.providers to authenticated;

-- 2. Owner + admin full-column reads. SECURITY DEFINER (security_invoker = false):
--    the view runs as its owner, so it can read every column, but it returns only
--    rows the caller owns -- or all rows when the caller is an admin. Row access is
--    enforced here in the WHERE, not by the (now narrowed) caller column grant.
--    This is the read path for the owner dashboard (business.ts listMyListings)
--    and the admin console (admin.ts listProviders). WRITES ARE UNCHANGED: they
--    still target public.providers under the existing providers_owner_* /
--    providers_admin_* RLS policies, so owner/admin create/update/delete and the
--    public (id,name,type) embeds keep working exactly as before.
create or replace view public.providers_admin_owner
  with (security_invoker = false) as
  select p.*
  from public.providers p
  where p.owner_id = (select auth.uid())
     or public.is_admin();

revoke all on public.providers_admin_owner from anon, public;
grant select on public.providers_admin_owner to authenticated;

-- 3. Pick up the new column privileges + view immediately.
notify pgrst, 'reload schema';

-- ─────────────────────────────────────────────────────────────────────────────
-- ROLLBACK (manual): restore the pre-migration full authenticated grant and drop
-- the view (re-opens the leak):
--   drop view if exists public.providers_admin_owner;
--   revoke select on public.providers from authenticated;
--   grant select on public.providers to authenticated;
--   notify pgrst, 'reload schema';
-- ─────────────────────────────────────────────────────────────────────────────
