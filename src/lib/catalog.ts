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
}

const KIND_LABEL: Record<ItemKind, string> = {
  destination: 'Destination',
  hotel: 'Hotel',
  activity: 'Activity',
}

export function kindLabel(kind: ItemKind): string {
  return KIND_LABEL[kind]
}

export function parseNights(durationDays?: string): { min: number; max: number } | undefined {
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
  return {
    kind: 'destination',
    slug: d.slug,
    name: d.name,
    sub: d.region,
    image: d.image,
    gradient: categoryGradient(d.category),
    href: `/destinations/${d.slug}`,
  }
}

function fromHotel(slug: string): CatalogItem | null {
  const h = hotels.find((x) => x.slug === slug)
  if (!h) return null
  return {
    kind: 'hotel',
    slug: h.slug,
    name: h.name,
    sub: `${h.category} · ${h.location}`,
    href: `/hotels#${h.slug}`,
    image: h.image,
    gradient: categoryGradient('Heritage & Cities'),
  }
}

function fromActivity(slug: string): CatalogItem | null {
  const a = activities.find((x) => x.slug === slug)
  if (!a) return null
  return {
    kind: 'activity',
    slug: a.slug,
    name: a.name,
    sub: a.location,
    href: `/activities#${a.slug}`,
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
