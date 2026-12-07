-- Public, read-only trip sharing.
--
-- Trips are owner/admin-only under RLS (see 0002). A shared link must work for
-- anyone, including signed-out visitors, WITHOUT opening a blanket SELECT policy
-- on trips/trip_items. So we expose a single SECURITY DEFINER function that
-- returns a trip and its itinerary ONLY when the caller presents the trip's
-- secret share_token. The token is an unguessable uuid the owner sets (and can
-- clear) from their own trip; knowing it is the capability.

create or replace function public.get_shared_trip(p_token uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'id',         t.id,
    'title',      t.title,
    'start_date', t.start_date,
    'party_size', t.party_size,
    'notes',      t.notes,
    'items', coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'id',        i.id,
          'kind',      i.kind,
          'slug',      i.slug,
          'day_index', i.day_index,
          'position',  i.position,
          'notes',     i.notes
        )
        order by i.day_index nulls last, i.position, i.created_at
      )
      from public.trip_items i
      where i.trip_id = t.id
    ), '[]'::jsonb)
  )
  from public.trips t
  where p_token is not null
    and t.share_token = p_token
  limit 1;
$$;

-- Only expose it to the API roles explicitly (Supabase grants to anon/authenticated
-- by default; keep the surface deliberate). PUBLIC never gets execute.
revoke execute on function public.get_shared_trip(uuid) from public;
grant  execute on function public.get_shared_trip(uuid) to anon, authenticated;
