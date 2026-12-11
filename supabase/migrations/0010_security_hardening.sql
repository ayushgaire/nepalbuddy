-- 0010_security_hardening.sql
--
-- Defense-in-depth on top of the existing RLS model (0001–0008). Everything here
-- is non-destructive and idempotent (safe to re-run). It changes NO policy and
-- NO data — it only tightens the table-privilege (GRANT) layer that sits under
-- RLS, so a misconfiguration at one layer is still caught by the other.
--
-- Context (verified against the live project as anon, 2026-12-10):
--   • RLS already returns ZERO rows to anon for every private table.
--   • Direct INSERT into inquiries by anon/authenticated is already rejected
--     (0007); the public path is the submit_inquiry() SECURITY DEFINER RPC.
-- This migration removes the leftover default privileges Supabase grants to the
-- anon role on those private tables, and narrows the profiles UPDATE grant to
-- the columns the app actually edits.
--
-- Independent of 0009 (account_type): touches no account_type column, so it may
-- be applied before or after 0009. Apply with the SQL editor or `supabase db
-- push`; it was NOT applied to any remote project by its author.

-- 1) Anon has no business touching private user data at the privilege layer.
--    RLS is the real gate; this makes the denial explicit and removes any stray
--    default grants. submit_inquiry() / get_shared_trip() are SECURITY DEFINER
--    and run as the function owner, so they are unaffected.
revoke all on public.profiles    from anon;
revoke all on public.trips       from anon;
revoke all on public.trip_items  from anon;
revoke all on public.saved_items from anon;
revoke all on public.inquiries   from anon;

-- 2) providers stays publicly readable (the verified registry, policy
--    providers_public_verified), but anon gets SELECT only — never write.
revoke all   on public.providers from anon;
grant  select on public.providers to anon;

-- 3) Narrow the authenticated UPDATE grant on profiles to the editable columns.
--    0008 granted UPDATE on ALL columns; the protect_profile_role trigger blocks
--    role escalation, but column-scoping means id / role / timestamps (and, once
--    0009 lands, account_type) cannot even be targeted through the Data API.
--    full_name + avatar_url are all the client edits (see updateProfile in
--    src/context/AuthContext.tsx). SELECT is left table-wide so RLS can scope
--    rows to own-or-admin and future columns (e.g. account_type) stay readable.
revoke update on public.profiles from authenticated;
grant  update (full_name, avatar_url) on public.profiles to authenticated;
grant  select on public.profiles to authenticated;
