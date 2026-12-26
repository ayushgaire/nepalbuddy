import { supabase } from '@/lib/supabase'

/* Bookable-product data layer for business owners.

   A `listing` is a real, priced product (a tour, trek, activity, stay…) that
   belongs to a `provider` the signed-in user owns. `listing_departures` are the
   dated, seat-limited inventory rows under a listing.

   RLS (migration 20261226154457) is the source of truth: an owner may read and
   write only listings whose provider they own; the public sees a listing only
   when it is `published` AND its provider is `verified`. `seats_booked` is never
   writable from the client — the server-side booking flow owns it — so this
   layer never sends it. These functions assume RLS is in force. */

export const LISTING_TYPES = ['tour', 'trek', 'activity', 'stay', 'transport', 'experience'] as const
export type ListingType = (typeof LISTING_TYPES)[number]

export const CURRENCIES = ['USD', 'NPR', 'EUR', 'GBP', 'AUD'] as const
export type Currency = (typeof CURRENCIES)[number]

export const PRICING_UNITS = ['per_person', 'per_group', 'per_night'] as const
export type PricingUnit = (typeof PRICING_UNITS)[number]

export const LISTING_STATUSES = ['draft', 'published', 'archived'] as const
export type ListingStatus = (typeof LISTING_STATUSES)[number]

export const DEPARTURE_STATUSES = ['open', 'closed', 'cancelled'] as const
export type DepartureStatus = (typeof DEPARTURE_STATUSES)[number]

export interface Listing {
  id: string
  provider_id: string
  type: ListingType
  slug: string
  title: string
  summary: string | null
  description: string | null
  location: string | null
  duration_days: number | null
  max_guests: number
  currency: Currency
  base_price_cents: number
  pricing_unit: PricingUnit
  cover_url: string | null
  status: ListingStatus
  created_at: string
  updated_at: string
}

export interface ListingDeparture {
  id: string
  listing_id: string
  starts_on: string
  ends_on: string | null
  price_cents: number | null
  seats_total: number
  seats_booked: number
  status: DepartureStatus
  created_at: string
}

/* ── Drafts (form shapes — money/number fields are strings for inputs) ──────── */

export interface ListingDraft {
  provider_id: string
  type: ListingType
  title: string
  slug: string
  summary: string
  description: string
  location: string
  duration_days: string
  max_guests: string
  currency: Currency
  base_price: string
  pricing_unit: PricingUnit
  cover_url: string
  status: ListingStatus
}

export const EMPTY_LISTING: ListingDraft = {
  provider_id: '',
  type: 'tour',
  title: '',
  slug: '',
  summary: '',
  description: '',
  location: '',
  duration_days: '',
  max_guests: '12',
  currency: 'USD',
  base_price: '',
  pricing_unit: 'per_person',
  cover_url: '',
  status: 'draft',
}

export function toListingDraft(l: Listing): ListingDraft {
  return {
    provider_id: l.provider_id,
    type: l.type,
    title: l.title,
    slug: l.slug,
    summary: l.summary ?? '',
    description: l.description ?? '',
    location: l.location ?? '',
    duration_days: l.duration_days != null ? String(l.duration_days) : '',
    max_guests: String(l.max_guests),
    currency: l.currency,
    base_price: centsToAmount(l.base_price_cents),
    pricing_unit: l.pricing_unit,
    cover_url: l.cover_url ?? '',
    status: l.status,
  }
}

export interface DepartureDraft {
  starts_on: string
  ends_on: string
  price: string
  seats_total: string
  status: DepartureStatus
}

export const EMPTY_DEPARTURE: DepartureDraft = {
  starts_on: '',
  ends_on: '',
  price: '',
  seats_total: '10',
  status: 'open',
}

export function toDepartureDraft(d: ListingDeparture): DepartureDraft {
  return {
    starts_on: d.starts_on,
    ends_on: d.ends_on ?? '',
    price: d.price_cents != null ? centsToAmount(d.price_cents) : '',
    seats_total: String(d.seats_total),
    status: d.status,
  }
}

/* ── Money + slug helpers ───────────────────────────────────────────────────── */

/** Major-unit string ("250" / "250.50") → integer cents, or null when blank. */
export function amountToCents(amount: string): number | null {
  const t = amount.trim()
  if (!t) return null
  const n = Number(t)
  if (!Number.isFinite(n) || n < 0) return null
  return Math.round(n * 100)
}

export function centsToAmount(cents: number): string {
  return (cents / 100).toFixed(2)
}

/** Normalise a title into a URL-safe slug matching the DB check `^[a-z0-9-]{3,120}$`. */
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120)
}

function intOrNull(v: string): number | null {
  const t = v.trim()
  if (!t) return null
  const n = Number.parseInt(t, 10)
  return Number.isFinite(n) ? n : null
}

function listingPayload(d: ListingDraft) {
  const slug = (d.slug.trim() || slugify(d.title)).trim()
  return {
    provider_id: d.provider_id,
    type: d.type,
    title: d.title.trim(),
    slug,
    summary: d.summary.trim() || null,
    description: d.description.trim() || null,
    location: d.location.trim() || null,
    duration_days: intOrNull(d.duration_days),
    max_guests: intOrNull(d.max_guests) ?? 12,
    currency: d.currency,
    base_price_cents: amountToCents(d.base_price) ?? 0,
    pricing_unit: d.pricing_unit,
    cover_url: d.cover_url.trim() || null,
    status: d.status,
  }
}

/* ── Listings CRUD ──────────────────────────────────────────────────────────── */

export async function listListingsForProviders(providerIds: string[]): Promise<Listing[]> {
  if (!supabase || providerIds.length === 0) return []
  const { data, error } = await supabase
    .from('listings')
    .select('*')
    .in('provider_id', providerIds)
    .order('created_at', { ascending: false })
  if (error) throw error
  return (data ?? []) as Listing[]
}

export async function createListing(d: ListingDraft): Promise<{ error?: string; id?: string }> {
  if (!supabase) return { error: 'No backend' }
  if (!d.provider_id) return { error: 'Choose which business this product belongs to.' }
  const { data, error } = await supabase.from('listings').insert(listingPayload(d)).select('id').single()
  if (error) return { error: error.message }
  return { id: (data as { id: string }).id }
}

export async function updateListing(id: string, d: ListingDraft): Promise<{ error?: string }> {
  if (!supabase) return { error: 'No backend' }
  const { error } = await supabase.from('listings').update(listingPayload(d)).eq('id', id)
  return { error: error?.message }
}

export async function deleteListing(id: string): Promise<{ error?: string }> {
  if (!supabase) return { error: 'No backend' }
  const { error } = await supabase.from('listings').delete().eq('id', id)
  return { error: error?.message }
}

/* ── Departures CRUD ────────────────────────────────────────────────────────── */

export async function listDepartures(listingId: string): Promise<ListingDeparture[]> {
  if (!supabase) return []
  const { data, error } = await supabase
    .from('listing_departures')
    .select('*')
    .eq('listing_id', listingId)
    .order('starts_on', { ascending: true })
  if (error) throw error
  return (data ?? []) as ListingDeparture[]
}

function departurePayload(d: DepartureDraft) {
  return {
    starts_on: d.starts_on,
    ends_on: d.ends_on.trim() || null,
    price_cents: amountToCents(d.price),
    seats_total: intOrNull(d.seats_total) ?? 1,
    status: d.status,
  }
}

export async function createDeparture(listingId: string, d: DepartureDraft): Promise<{ error?: string }> {
  if (!supabase) return { error: 'No backend' }
  if (!d.starts_on) return { error: 'A start date is required.' }
  const { error } = await supabase.from('listing_departures').insert({ listing_id: listingId, ...departurePayload(d) })
  return { error: error?.message }
}

export async function updateDeparture(id: string, d: DepartureDraft): Promise<{ error?: string }> {
  if (!supabase) return { error: 'No backend' }
  const { error } = await supabase.from('listing_departures').update(departurePayload(d)).eq('id', id)
  return { error: error?.message }
}

export async function deleteDeparture(id: string): Promise<{ error?: string }> {
  if (!supabase) return { error: 'No backend' }
  const { error } = await supabase.from('listing_departures').delete().eq('id', id)
  return { error: error?.message }
}
