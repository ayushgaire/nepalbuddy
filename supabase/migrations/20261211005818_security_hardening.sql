-- 0010: Defense-in-depth on top of RLS. Non-destructive, idempotent.
-- Removes leftover default privileges Supabase grants to anon on private tables,
-- and narrows the profiles UPDATE grant to the columns the app actually edits.

-- 1) Anon has no business touching private user data at the privilege layer.
revoke all on public.profiles    from anon;
revoke all on public.trips       from anon;
revoke all on public.trip_items  from anon;
revoke all on public.saved_items from anon;
revoke all on public.inquiries   from anon;

-- 2) providers stays publicly readable (verified registry), anon SELECT only.
revoke all   on public.providers from anon;
grant  select on public.providers to anon;

-- 3) Narrow authenticated UPDATE on profiles to editable columns only.
revoke update on public.profiles from authenticated;
grant  update (full_name, avatar_url) on public.profiles to authenticated;
grant  select on public.profiles to authenticated;;
