-- 0008: Restore application permissions. RLS policies remain in place.
grant select, update
on public.profiles to authenticated;

grant select, insert, update, delete
on public.saved_items,
   public.trips,
   public.trip_items
to authenticated;

grant select
on public.inquiries to authenticated;

grant update (status)
on public.inquiries to authenticated;

revoke insert
on public.inquiries from anon, authenticated;;
