-- Remove contact PII (and internal provenance) from the anonymous/public read
-- surface of public.providers.
--
-- Background
-- ----------
-- providers is a public "verified registry": the providers_public_verified RLS
-- policy lets anon + authenticated read rows where status = 'verified'. RLS is
-- row-level ONLY, so which columns anon can read is governed by the SELECT
-- column grant, not by the policy.
--
-- Migration 20261226190000_security_hardening_audit (section B) already removed
-- owner_id, verified_by, stripe_account_id, charges_enabled, payouts_enabled and
-- notes from the anon grant. It deliberately kept phone, email and whatsapp so a
-- public directory could display how to contact a verified business. That leaves
-- personal contact details readable by any unauthenticated client holding the
-- (client-bundle-shipped) anon key — e.g. a direct call to
-- /rest/v1/providers?select=email,phone,whatsapp returns them for every verified
-- provider.
--
-- This migration narrows the anon grant to display-only columns: it drops the
-- three contact-PII columns (phone, email, whatsapp) plus source_url (internal
-- scraping provenance, never a display field). Public traveller pages read only
-- id/name/type (the /experiences listing embed is `provider:providers(id,name,
-- type)`) and show website/maps_url, so none of them read the dropped columns.
--
-- Honest severity
-- ---------------
-- Real, low-to-moderate. The anon key ships in the client bundle, so these
-- columns were bulk-harvestable contact PII for every verified provider via
-- PostgREST. It is NOT a credential or payment leak — stripe_account_id,
-- charges_enabled, payouts_enabled and owner_id were already closed in
-- 20261226190000. No RPC re-exposes this data: list_booking_listings returns
-- only the provider name.
--
-- Unaffected
-- ----------
-- authenticated keeps its full table-level SELECT grant, so the owner dashboard
-- (business.ts `select('*')`), admin reads (admin.ts) and booking reads are
-- untouched. Owner/admin visibility and all writes stay governed by the existing
-- providers_owner_* / providers_admin_* RLS policies. Row access for anon is
-- unchanged (still status = 'verified').
--
-- Kept public on purpose
-- ----------------------
-- license_no and license_authority remain anon-readable: they are the public
-- verification credential of a licensed operator (intentionally kept by
-- 20261226190000). If product later deems them private, drop them from the grant
-- below.
--
-- Non-destructive to data. Reversible (see ROLLBACK note).

revoke select on public.providers from anon;
grant select (
  id, name, type, website, maps_url,
  license_no, license_authority,
  status, verified_at, booking_requests_enabled,
  created_at, updated_at
) on public.providers to anon;

-- Ensure PostgREST picks up the new column privileges immediately.
notify pgrst, 'reload schema';

-- ─────────────────────────────────────────────────────────────────────────────
-- ROLLBACK (manual): restore the pre-migration anon grant (contact PII readable):
--   revoke select on public.providers from anon;
--   grant select (
--     id, name, type, website, phone, email, whatsapp, maps_url,
--     license_no, license_authority, source_url, status, verified_at,
--     booking_requests_enabled, created_at, updated_at
--   ) on public.providers to anon;
--   notify pgrst, 'reload schema';
-- ─────────────────────────────────────────────────────────────────────────────
