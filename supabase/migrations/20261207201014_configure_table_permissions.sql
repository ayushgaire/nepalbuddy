revoke all privileges on table
  public.profiles,
  public.saved_items,
  public.trips,
  public.trip_items,
  public.providers,
  public.inquiries
from anon, authenticated;

grant select, update on public.profiles
to authenticated;