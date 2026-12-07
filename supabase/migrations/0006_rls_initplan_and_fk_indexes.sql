-- Performance hardening (Supabase advisors).
--
-- B1 — auth_rls_initplan: RLS policies that call auth.uid() / is_admin()
-- directly re-run them once PER ROW. Wrapping each call in a scalar subselect
-- `(select …)` makes Postgres evaluate it once per statement (an InitPlan),
-- which matters as these tables grow. Behaviour is identical; only the plan
-- changes. Policies are recreated verbatim except for that wrapping.
--
-- B2 — unindexed_foreign_keys: add covering indexes for the two FKs that had
-- none, so joins / cascade lookups don't seq-scan.

-- ── profiles
drop policy if exists profiles_select_own_or_admin on public.profiles;
create policy profiles_select_own_or_admin on public.profiles
  for select to authenticated
  using (((select auth.uid()) = id) or (select public.is_admin()));

drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- ── saved_items
drop policy if exists saved_items_owner_all on public.saved_items;
create policy saved_items_owner_all on public.saved_items
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- ── trips
drop policy if exists trips_owner_all on public.trips;
create policy trips_owner_all on public.trips
  for all to authenticated
  using (((select auth.uid()) = user_id) or (select public.is_admin()))
  with check ((select auth.uid()) = user_id);

-- ── trip_items
drop policy if exists trip_items_via_trip on public.trip_items;
create policy trip_items_via_trip on public.trip_items
  for all to authenticated
  using (exists (select 1 from public.trips t
                 where t.id = trip_items.trip_id
                   and ((t.user_id = (select auth.uid())) or (select public.is_admin()))))
  with check (exists (select 1 from public.trips t
                      where t.id = trip_items.trip_id
                        and t.user_id = (select auth.uid())));

-- ── inquiries
drop policy if exists inquiries_select_own_or_admin on public.inquiries;
create policy inquiries_select_own_or_admin on public.inquiries
  for select to authenticated
  using (((select auth.uid()) = user_id) or (select public.is_admin()));

drop policy if exists inquiries_admin_update on public.inquiries;
create policy inquiries_admin_update on public.inquiries
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- ── B2: covering indexes for foreign keys
create index if not exists inquiries_provider_id_idx on public.inquiries (provider_id);
create index if not exists providers_verified_by_idx on public.providers (verified_by);
