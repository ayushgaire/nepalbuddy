import { supabase } from '@/lib/supabase'

/* Traveller-facing read layer for the operator marketplace.

   Providers build bookable products as `listings` with dated, seat-limited
   `listing_departures` (see src/lib/listings.ts for the owner side). This module
   is the public, read-only counterpart: it surfaces only what RLS already makes
   public — a `listing` whose status is `published` AND whose provider is
   `verified`, with that provider's non-private fields and the listing's
   departures. No write path lives here; a traveller "requests to book" through
   the existing honest enquiry flow (submit_inquiry / BookingModal), which takes
   no payment and routes the request to the operator.

   RLS (migrations 20261226154457 / 20261226193000) is the source of truth, so
   these queries never re-check published/verified in JS — they only ask for
   `status = 'published'` and let the policies hide everything else. */

export type ExperienceType = 'tour' | 'trek' | 'activity' | 'stay' | 'transport' | 'experience'
export type PricingUnit = 'per_person' | 'per_group' | 'per_night'
export type DepartureStatus = 'open' | 'closed' | 'cancelled'

export interface ExperienceDeparture {
  id: string
  starts_on: string
  ends_on: string | null
  price_cents: number | null
  seats_total: number
  seats_booked: number
  status: DepartureStatus
}

export interface ExperienceProvider {
  id: string
  name: string
  type: string
}

export interface Experience {
  id: string
  type: ExperienceType
  slug: string
  title: string
  summary: string | null
  description: string | null
  location: string | null
  duration_days: number | null
  max_guests: number
  currency: string
  base_price_cents: number
  pricing_unit: PricingUnit
  cover_url: string | null
  updated_at: string
  provider: ExperienceProvider
  departures: ExperienceDeparture[]
}

/* Select only public provider columns — never phone/email/owner_id/stripe fields. */
const SELECT =
  'id,type,slug,title,summary,description,location,duration_days,max_guests,currency,base_price_cents,pricing_unit,cover_url,updated_at,' +
  'provider:providers(id,name,type),' +
  'departures:listing_departures(id,starts_on,ends_on,price_cents,seats_total,seats_booked,status)'

/** PostgREST returns an embedded to-one as an object, but types it loosely; normalise. */
function toExperience(row: unknown): Experience | null {
  const r = row as Record<string, unknown>
  const providerRaw = Array.isArray(r.provider) ? r.provider[0] : r.provider
  if (!providerRaw) return null // provider hidden by RLS (not verified) — skip
  const provider = providerRaw as ExperienceProvider
  const departures = (Array.isArray(r.departures) ? r.departures : []) as ExperienceDeparture[]
  return { ...(r as object), provider, departures } as Experience
}

export async function listPublishedExperiences(): Promise<Experience[]> {
  if (!supabase) return []
  const { data, error } = await supabase
    .from('listings')
    .select(SELECT)
    .eq('status', 'published')
    .order('created_at', { ascending: false })
  if (error) throw error
  return (data ?? []).map(toExperience).filter((e): e is Experience => e !== null)
}

export async function getPublishedExperience(id: string): Promise<Experience | null> {
  if (!supabase) return null
  const { data, error } = await supabase.from('listings').select(SELECT).eq('status', 'published').eq('id', id).maybeSingle()
  if (error) throw error
  return data ? toExperience(data) : null
}

/* ── Availability (honest, derived only from what the operator published) ─────── */

/** Local calendar date as an ISO `YYYY-MM-DD` string, for comparing to a date column. */
export function todayISO(): string {
  const now = new Date()
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}

export function seatsLeft(d: ExperienceDeparture): number {
  return Math.max(0, d.seats_total - d.seats_booked)
}

/** Price for a departure: its own override, else the listing's base price. */
export function departurePriceCents(e: Experience, d: ExperienceDeparture): number {
  return d.price_cents ?? e.base_price_cents
}

/** Open departures starting today or later, soonest first. Closed/cancelled/past are dropped. */
export function openFutureDepartures(e: Experience, today = todayISO()): ExperienceDeparture[] {
  return e.departures
    .filter((d) => d.status === 'open' && d.starts_on >= today)
    .sort((a, b) => a.starts_on.localeCompare(b.starts_on))
}

export type AvailabilityState = 'available' | 'soldout' | 'request'

export interface Availability {
  state: AvailabilityState
  openCount: number
  bookableCount: number
  nextDate: string | null
  seatsLeftNext: number | null
  fromCents: number
}

/** Summarise a listing's bookable availability for honest badges/labels. */
export function availabilityOf(e: Experience, today = todayISO()): Availability {
  const open = openFutureDepartures(e, today)
  const bookable = open.filter((d) => seatsLeft(d) > 0)
  if (open.length === 0) {
    return { state: 'request', openCount: 0, bookableCount: 0, nextDate: null, seatsLeftNext: null, fromCents: e.base_price_cents }
  }
  if (bookable.length === 0) {
    return { state: 'soldout', openCount: open.length, bookableCount: 0, nextDate: open[0].starts_on, seatsLeftNext: 0, fromCents: e.base_price_cents }
  }
  const fromCents = Math.min(...bookable.map((d) => departurePriceCents(e, d)))
  return {
    state: 'available',
    openCount: open.length,
    bookableCount: bookable.length,
    nextDate: bookable[0].starts_on,
    seatsLeftNext: seatsLeft(bookable[0]),
    fromCents,
  }
}

export function formatPrice(currency: string, cents: number): string {
  return `${currency} ${(cents / 100).toLocaleString('en', { maximumFractionDigits: 0 })}`
}

export function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00`).toLocaleDateString('en', { day: 'numeric', month: 'short', year: 'numeric' })
}

/** "1 day" / "14 days" — correct singular/plural. */
export function formatDuration(days: number): string {
  return `${days} ${days === 1 ? 'day' : 'days'}`
}
