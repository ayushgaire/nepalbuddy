-- Least-privilege cleanup on four older identity/app tables.
--
-- The Supabase GRANT ALL default left the `authenticated` login role holding
-- TRUNCATE, TRIGGER, and REFERENCES on profiles, saved_items, trips and
-- trip_items, alongside the CRUD privileges the app actually uses. TRUNCATE
-- bypasses RLS, so in principle it empties a whole table.
--
-- Honest severity: this is NOT remotely exploitable. PostgREST exposes no
-- TRUNCATE verb, and end users authenticate with a JWT, not a database login, so
-- they cannot issue TRUNCATE / CREATE TRIGGER / ALTER ... ADD FOREIGN KEY. This
-- is defense-in-depth least-privilege, matching the grant hardening already
-- applied to listing_moderation. SELECT / INSERT / UPDATE / DELETE are kept, so
-- every existing owner/admin dashboard flow is unaffected (row access stays
-- governed by the existing RLS policies).
--
-- Non-destructive to data. Reversible (see ROLLBACK note).
revoke truncate, references, trigger on public.profiles    from authenticated;
revoke truncate, references, trigger on public.saved_items from authenticated;
revoke truncate, references, trigger on public.trips       from authenticated;
revoke truncate, references, trigger on public.trip_items  from authenticated;

-- ROLLBACK (manual, not recommended):
--   grant truncate, references, trigger on public.profiles    to authenticated;
--   grant truncate, references, trigger on public.saved_items to authenticated;
--   grant truncate, references, trigger on public.trips       to authenticated;
--   grant truncate, references, trigger on public.trip_items  to authenticated;
