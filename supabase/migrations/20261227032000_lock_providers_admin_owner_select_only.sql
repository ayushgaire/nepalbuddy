-- Follow-up to 20261227030000_restrict_provider_pii_from_authenticated.
--
-- Supabase configures ALTER DEFAULT PRIVILEGES so that every new object in schema
-- public is granted ALL to anon, authenticated and service_role. providers_admin_owner
-- is a simple, AUTO-UPDATABLE view, and it is SECURITY DEFINER (security_invoker=false),
-- so DML through it runs with the view owner's rights and BYPASSES the base-table RLS.
-- Leaving `authenticated` with the auto-granted INSERT/UPDATE/DELETE would therefore
-- be a write path into public.providers that sidesteps the providers_owner_* /
-- providers_admin_* policies (e.g. an owner could self-verify or rewrite owner_id).
--
-- The parent migration granted SELECT but did not revoke the default ALL. Restrict
-- the view to SELECT for authenticated and remove anon/public entirely.
-- service_role / postgres are intentionally left with full access (they bypass RLS
-- anyway and are not traveller-facing).

revoke all privileges on public.providers_admin_owner from authenticated, anon, public;
grant select on public.providers_admin_owner to authenticated;

notify pgrst, 'reload schema';
