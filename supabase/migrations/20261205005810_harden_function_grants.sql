-- Lock down helper/trigger functions so they are not callable via the REST API.

-- Trigger-only functions: never meant to be invoked directly. Triggers still
-- fire regardless of EXECUTE grants.
revoke all on function public.handle_new_user() from public;
revoke all on function public.protect_profile_role() from public;
revoke all on function public.set_updated_at() from public;
revoke all on function public.set_inquiry_reference() from public;

-- is_admin() is a policy helper for signed-in users only; anon must not call it.
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

-- Split the providers read policy so the anonymous path never calls is_admin().
drop policy "providers_public_verified" on public.providers;
create policy "providers_public_verified" on public.providers
  for select to anon, authenticated using (status = 'verified');
create policy "providers_admin_read" on public.providers
  for select to authenticated using (public.is_admin());
;
