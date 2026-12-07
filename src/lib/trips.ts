import { supabase } from '@/lib/supabase'
import type { ItemKind } from '@/lib/catalog'

export interface Trip {
  id: string
  title: string
  start_date: string | null
  party_size: number
  notes: string | null
  share_token: string | null
  created_at: string
  updated_at: string
}

export interface TripItem {
  id: string
  trip_id: string
  kind: ItemKind
  slug: string
  day_index: number | null
  position: number
  notes: string | null
  created_at: string
}

/** A trip opened through a public share link (no account needed). */
export interface SharedTrip {
  id: string
  title: string
  start_date: string | null
  party_size: number
  notes: string | null
  items: Pick<TripItem, 'id' | 'kind' | 'slug' | 'day_index' | 'position' | 'notes'>[]
}

function db() {
  if (!supabase) {
    throw new Error('Trips need the backend configured. Set the Supabase env vars to enable sync.')
  }
  return supabase
}

export async function listTrips(): Promise<Trip[]> {
  const { data, error } = await db()
    .from('trips')
    .select('*')
    .order('updated_at', { ascending: false })
  if (error) throw error
  return (data ?? []) as Trip[]
}

export async function getTrip(id: string): Promise<Trip | null> {
  const { data, error } = await db().from('trips').select('*').eq('id', id).maybeSingle()
  if (error) throw error
  return (data as Trip) ?? null
}

export async function createTrip(userId: string, title = 'My Nepal trip'): Promise<Trip> {
  const { data, error } = await db()
    .from('trips')
    .insert({ user_id: userId, title })
    .select('*')
    .single()
  if (error) throw error
  return data as Trip
}

export async function updateTrip(
  id: string,
  patch: Partial<Pick<Trip, 'title' | 'start_date' | 'party_size' | 'notes'>>,
): Promise<Trip> {
  const { data, error } = await db().from('trips').update(patch).eq('id', id).select('*').single()
  if (error) throw error
  return data as Trip
}

export async function deleteTrip(id: string): Promise<void> {
  const { error } = await db().from('trips').delete().eq('id', id)
  if (error) throw error
}

/** Turn sharing on (mints an unguessable token) or off (clears it). */
export async function setTripShared(id: string, shared: boolean): Promise<string | null> {
  const token = shared ? crypto.randomUUID() : null
  const { error } = await db().from('trips').update({ share_token: token }).eq('id', id)
  if (error) throw error
  return token
}

export async function listTripItems(tripId: string): Promise<TripItem[]> {
  const { data, error } = await db()
    .from('trip_items')
    .select('*')
    .eq('trip_id', tripId)
    .order('day_index', { ascending: true, nullsFirst: false })
    .order('position', { ascending: true })
    .order('created_at', { ascending: true })
  if (error) throw error
  return (data ?? []) as TripItem[]
}

export async function addTripItem(
  tripId: string,
  item: { kind: ItemKind; slug: string; day_index: number | null; position: number },
): Promise<TripItem> {
  const { data, error } = await db()
    .from('trip_items')
    .insert({ trip_id: tripId, ...item })
    .select('*')
    .single()
  if (error) throw error
  return data as TripItem
}

export async function updateTripItem(
  id: string,
  patch: Partial<Pick<TripItem, 'day_index' | 'position' | 'notes'>>,
): Promise<void> {
  const { error } = await db().from('trip_items').update(patch).eq('id', id)
  if (error) throw error
}

export async function removeTripItem(id: string): Promise<void> {
  const { error } = await db().from('trip_items').delete().eq('id', id)
  if (error) throw error
}

/** Public read of a shared trip via its token. Works signed-out (SECURITY DEFINER RPC). */
export async function getSharedTrip(token: string): Promise<SharedTrip | null> {
  const { data, error } = await db().rpc('get_shared_trip', { p_token: token })
  if (error) throw error
  return (data as SharedTrip) ?? null
}
