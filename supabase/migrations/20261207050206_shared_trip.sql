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

revoke execute on function public.get_shared_trip(uuid) from public;
grant  execute on function public.get_shared_trip(uuid) to anon, authenticated;;
