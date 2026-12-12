-- Harden inquiry intake: make submit_inquiry() the ONLY way to create a row.
-- The app submits exclusively through the submit_inquiry RPC (SECURITY DEFINER,
-- validated + rate-limited), so the direct anon/authenticated INSERT policy is
-- unused surface that bypasses those checks. Dropping it leaves no INSERT policy,
-- so PostgREST rejects direct inserts; the RPC is unaffected. Reversible.
drop policy if exists "inquiries_insert_with_consent" on public.inquiries;;
