-- Harden inquiry intake: make submit_inquiry() the ONLY way to create a row.
--
-- 0002 added an anon/authenticated INSERT policy (consent = true). That let a
-- client POST straight to /rest/v1/inquiries and bypass the server-side
-- validation and the same-email rate limit that submit_inquiry() enforces
-- (0004). The app already submits exclusively through the submit_inquiry RPC
-- (see src/lib/inquiries.ts), so the direct-insert path is unused surface.
--
-- Dropping the policy leaves inquiries with no INSERT policy, so PostgREST
-- rejects direct inserts from anon and authenticated. submit_inquiry() is
-- SECURITY DEFINER and runs as the function owner, so it is unaffected and
-- stays the single, validated, rate-limited entry point. Non-destructive and
-- reversible (recreate the policy to roll back).

drop policy if exists "inquiries_insert_with_consent" on public.inquiries;
