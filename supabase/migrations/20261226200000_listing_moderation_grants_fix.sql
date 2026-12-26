-- Tighten listing_moderation privileges.
--
-- Supabase applies default privileges that GRANT ALL on every new table in the
-- public schema to both `anon` and `authenticated`. That silently gave `anon`
-- SELECT/INSERT/UPDATE/DELETE/TRUNCATE on listing_moderation. RLS blocks anon
-- row access (there is no anon policy), but TRUNCATE is NOT subject to RLS, so
-- the grant is a real latent hole.
--
-- Strip both roles back to intent: anon gets nothing; authenticated keeps only
-- SELECT/INSERT/UPDATE, with rows still gated by RLS (owner-read + admin-all).
-- All privileged writes flow through the SECURITY DEFINER moderate_listing RPC,
-- which does not depend on these grants.
revoke all on public.listing_moderation from anon;
revoke all on public.listing_moderation from authenticated;
grant select, insert, update on public.listing_moderation to authenticated;

notify pgrst, 'reload schema';

-- ROLLBACK (manual): nothing to undo for security; to restore Supabase defaults
--   grant all on public.listing_moderation to anon, authenticated;
