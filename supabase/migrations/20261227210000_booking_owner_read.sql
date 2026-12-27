-- Keep the existing traveler/owner read rule without requiring authenticated
-- clients to read the private providers.owner_id column on the base table.
-- The view also serves admins, so explicitly require ownership even for them.
alter policy booking_requests_read on public.booking_requests
  using (
    traveler_id = (select auth.uid())
    or exists (
      select 1 from public.providers_admin_owner as p
      where p.id = booking_requests.provider_id
        and p.owner_id = (select auth.uid())
    )
  );

-- The same restricted column was used in the inquiry inbox, marketplace
-- inventory and order policies. Keep each existing operation and role.

alter policy inquiries_select_provider_owner on public.inquiries
  using (exists (
    select 1 from public.providers_admin_owner p
    where p.id = inquiries.provider_id and p.owner_id = (select auth.uid())
  ));

alter policy inquiries_update_provider_owner on public.inquiries
  using (exists (
    select 1 from public.providers_admin_owner p
    where p.id = inquiries.provider_id and p.owner_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.providers_admin_owner p
    where p.id = inquiries.provider_id and p.owner_id = (select auth.uid())
  ));

alter policy listings_owner_read on public.listings
  using (exists (select 1 from public.providers_admin_owner p
    where p.id = listings.provider_id and p.owner_id = (select auth.uid())));

alter policy listings_owner_insert on public.listings
  with check (exists (select 1 from public.providers_admin_owner p
    where p.id = listings.provider_id and p.owner_id = (select auth.uid())));

alter policy listings_owner_update on public.listings
  using (exists (select 1 from public.providers_admin_owner p
    where p.id = listings.provider_id and p.owner_id = (select auth.uid())))
  with check (exists (select 1 from public.providers_admin_owner p
    where p.id = listings.provider_id and p.owner_id = (select auth.uid())));

alter policy listings_owner_delete on public.listings
  using (exists (select 1 from public.providers_admin_owner p
    where p.id = listings.provider_id and p.owner_id = (select auth.uid())));

alter policy departures_owner_all on public.listing_departures
  using (exists (
    select 1 from public.listings l join public.providers_admin_owner p on p.id = l.provider_id
    where l.id = listing_departures.listing_id and p.owner_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.listings l join public.providers_admin_owner p on p.id = l.provider_id
    where l.id = listing_departures.listing_id and p.owner_id = (select auth.uid())
  ));

alter policy orders_read on public.orders
  using (
    traveler_id = (select auth.uid())
    or exists (select 1 from public.providers_admin_owner p
      where p.id = orders.provider_id and p.owner_id = (select auth.uid()))
    or (select public.is_admin())
  );

alter policy listing_moderation_owner_read on public.listing_moderation
  using (exists (
    select 1 from public.listings l
    join public.providers_admin_owner p on p.id = l.provider_id
    where l.id = listing_moderation.listing_id
      and p.owner_id = (select auth.uid())
  ));
