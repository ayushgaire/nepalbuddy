-- Lock helper/trigger functions out of the REST API, and split the providers
-- read policy so the anonymous path never calls is_admin().
-- (Supabase grants EXECUTE to anon/authenticated by default, so revoke by role.)

revoke all on function public.handle_new_user()      from public, anon, authenticated;
revoke all on function public.protect_profile_role() from public, anon, authenticated;
revoke all on function public.set_updated_at()        from public, anon, authenticated;
revoke all on function public.set_inquiry_reference() from public, anon, authenticated;

-- is_admin() stays callable by signed-in users (RLS policies need it), never anon.
revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- Providers: anyone reads verified rows; admins read everything. Two permissive
-- policies are OR'd, so the anon path evaluates only the plain status check.
create policy "providers_public_verified" on public.providers
  for select to anon, authenticated using (status = 'verified');
create policy "providers_admin_read" on public.providers
  for select to authenticated using (public.is_admin());
