-- Supabase grants EXECUTE to anon/authenticated by default; revoke by role name.
revoke all on function public.handle_new_user()      from anon, authenticated;
revoke all on function public.protect_profile_role() from anon, authenticated;
revoke all on function public.set_updated_at()        from anon, authenticated;
revoke all on function public.set_inquiry_reference() from anon, authenticated;

-- is_admin() stays callable by signed-in users (RLS policies need it), never anon.
revoke all on function public.is_admin() from anon;
grant execute on function public.is_admin() to authenticated;
;
