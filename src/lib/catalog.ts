// A single place to resolve a trip/saved item ({ kind, slug }) into something
// renderable, and to feed the "add to trip" pickers. Everything here is derived
// from the real content in src/data — no invented places, prices or figures.

import { destinations, getDestination } from '@/data/destinations'
import { hotels } from '@/data/hotels'
import { activities } from '@/data/activities'
import { categoryGradient } from '@/lib/images'

export type ItemKind = 'destination' | 'hotel' | 'activity'

export interface CatalogItem {
  kind: ItemKind
  slug: string
  name: string
  sub: string
  image: string
  gradient: string
  href?: string
  /** Indicative land-cost per person per day, where the source data has it. */
  perDay?: { min: number; max: number }
  /** Nights the destination's own duration implies, for budget/day math. */
  nights?: { min: number; max: number }
  /** Published nightly rate for hotels (reference only; nights not assumed). */
  perNight?: number
}

const KIND_LABEL: Record<ItemKind, string> = {
  destination: 'Destination',
  hotel: 'Hotel',
  activity: 'Activity',
}

export function kindLabel(kind: ItemKind): string {
  return KIND_LABEL[kind]
}

function parseNights(durationDays?: string): { min: number; max: number } | undefined {
  if (!durationDays) return undefined
  const nums = durationDays.match(/\d+/g)?.map(Number) ?? []
  if (nums.length === 0) return undefined
  const min = nums[0]
  const max = nums[1] ?? nums[0]
  return { min, max }
}

function fromDestination(slug: string): CatalogItem | null {
  const d = getDestination(slug)
  if (!d) return null
  const item: CatalogItem = {
    kind: 'destination',
    slug: d.slug,
    name: d.name,
    sub: d.region,
    image: d.image,
    gradient: categoryGradient(d.category),
    href: `/destinations/${d.slug}`,
    nights: parseNights(d.durationDays),
  }
  if (d.costPerDayMin || d.costPerDayMax) {
    item.perDay = { min: d.costPerDayMin ?? 0, max: d.costPerDayMax ?? d.costPerDayMin ?? 0 }
  }
  return item
}

function fromHotel(slug: string): CatalogItem | null {
  const h = hotels.find((x) => x.slug === slug)
  if (!h) return null
  return {
    kind: 'hotel',
    slug: h.slug,
    name: h.name,
    sub: `${h.tier} · ${h.location}`,
    image: h.image,
    gradient: categoryGradient('Heritage & Cities'),
    perNight: h.pricePerNight,
  }
}

function fromActivity(slug: string): CatalogItem | null {
  const a = activities.find((x) => x.slug === slug)
  if (!a) return null
  return {
    kind: 'activity',
    slug: a.slug,
    name: a.name,
    sub: a.locations.slice(0, 2).join(', '),
    image: a.image,
    gradient: categoryGradient('Adventure'),
  }
}

export function resolveItem(kind: ItemKind, slug: string): CatalogItem | null {
  if (kind === 'destination') return fromDestination(slug)
  if (kind === 'hotel') return fromHotel(slug)
  if (kind === 'activity') return fromActivity(slug)
  return null
}

/** Full lists for the "add places" picker, already shaped as CatalogItems. */
export const catalog: Record<ItemKind, CatalogItem[]> = {
  destination: destinations
    .map((d) => fromDestination(d.slug))
    .filter((x): x is CatalogItem => x !== null),
  hotel: hotels
    .map((h) => fromHotel(h.slug))
    .filter((x): x is CatalogItem => x !== null),
  activity: activities
    .map((a) => fromActivity(a.slug))
    .filter((x): x is CatalogItem => x !== null),
}

export interface BudgetEstimate {
  hasAny: boolean
  nights: { min: number; max: number }
  perPerson: { min: number; max: number }
  hotelNightly: number // sum of nightly rates of hotels in the trip (reference)
}

/**
 * Honest, transparent estimate that mirrors the existing Trip planner:
 * land cost = sum over destinations of (per-day × that trek's own days).
 * Hotels are summed separately as a nightly-rate reference (we don't assume how
 * many nights), and activities carry no price. Nothing here is a quote.
 */
export function estimateBudget(items: CatalogItem[]): BudgetEstimate {
  let nightsMin = 0
  let nightsMax = 0
  let perMin = 0
  let perMax = 0
  let hotelNightly = 0
  let hasAny = false

  for (const it of items) {
    if (it.kind === 'destination' && it.perDay && it.nights) {
      hasAny = true
      nightsMin += it.nights.min
      nightsMax += it.nights.max
      perMin += it.perDay.min * it.nights.min
      perMax += it.perDay.max * it.nights.max
    }
    if (it.kind === 'hotel' && it.perNight) {
      hasAny = true
      hotelNightly += it.perNight
    }
  }

  return {
    hasAny,
    nights: { min: nightsMin, max: nightsMax },
    perPerson: { min: perMin, max: perMax },
    hotelNightly,
  }
}
