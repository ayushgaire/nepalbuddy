// What a trip's stops cost, kept to figures we can point at. Two kinds are
// never added together: entry fees a named body publishes (NPR), and
// NepalBuddy's own per-day planning ranges (USD), which nobody publishes.
// Everything else is listed as having no price.

import { getDestination } from '@/data/destinations'
import {
  admissionPrices, transportFares, travelerCategories, PRICE_CHECKED_ISO, type TravelerCategory,
} from '@/data/travelPrices'
import { parseNights, resolveItem, type CatalogItem, type ItemKind } from '@/lib/catalog'
import { hubFor } from '@/lib/destinationHub'

export interface FeeLine {
  slug: string
  name: string
  /** NPR per person for the chosen visitor type; null until one is chosen. */
  each: number | null
  allRates: string
  source: string
}

export interface PlanningLine {
  slug: string
  name: string
  perDay: { min: number; max: number }
  days: { min: number; max: number }
  usd: { min: number; max: number }
}

export interface UnpricedLine {
  key: string
  name: string
  reason: string
  href?: string
}

export interface TripCosts {
  checked: string
  fees: FeeLine[]
  /** Per person, then for the whole party. Null until a visitor type is chosen. */
  feeTotal: { each: number; party: number } | null
  planning: PlanningLine[]
  planningTotal: { each: { min: number; max: number }; party: { min: number; max: number } } | null
  unpriced: UnpricedLine[]
  fares: (typeof transportFares)[number][]
}

export const npr = (n: number) => `NPR ${n.toLocaleString('en-US')}`
export const usd = (r: { min: number; max: number }) =>
  r.min === r.max ? `$${r.min.toLocaleString('en-US')}` : `$${r.min.toLocaleString('en-US')}–$${r.max.toLocaleString('en-US')}`
export const span = (r: { min: number; max: number }) => (r.min === r.max ? `${r.min}` : `${r.min}–${r.max}`)

/** Each stop once, in the order first seen. */
export function uniqueStops(stops: readonly { kind: ItemKind; slug: string }[]): CatalogItem[] {
  const seen = new Map<string, CatalogItem>()
  for (const s of stops) {
    const item = resolveItem(s.kind, s.slug)
    if (item) seen.set(`${s.kind}:${s.slug}`, item)
  }
  return [...seen.values()]
}

export function tripCosts(
  stops: readonly { kind: ItemKind; slug: string }[],
  partySize: number,
  visitor: TravelerCategory | '',
): TripCosts {
  const fees: FeeLine[] = []
  const planning: PlanningLine[] = []
  const unpriced: UnpricedLine[] = []
  const items = uniqueStops(stops)

  for (const item of items) {
    const fee = item.kind === 'destination' ? admissionPrices.find((p) => p.slug === item.slug) : undefined
    if (fee) {
      fees.push({
        slug: item.slug,
        name: item.name,
        each: visitor ? fee[visitor] : null,
        allRates: travelerCategories.map((c) => `${c.label}: ${npr(fee[c.id])}`).join(' · '),
        source: fee.source,
      })
    }
    const days = parseNights(getDestination(item.slug)?.durationDays)
    const ranged = item.kind === 'destination' && item.perDay && days
    if (ranged && item.perDay && days) {
      planning.push({
        slug: item.slug,
        name: item.name,
        perDay: item.perDay,
        days,
        usd: { min: item.perDay.min * days.min, max: item.perDay.max * days.max },
      })
    }
    if (!fee && !ranged) {
      unpriced.push({
        key: `${item.kind}:${item.slug}`,
        name: item.name,
        href: item.href,
        reason:
          item.kind === 'hotel'
            ? 'Room price not listed. Ask the property.'
            : item.kind === 'activity'
              ? 'Price not listed. Ask the operator.'
              : item.perDay
                ? `Daily range $${item.perDay.min}–$${item.perDay.max}, but no set number of days.`
                : 'Price not listed.',
      })
    }
  }

  const feeEach = fees.reduce((sum, f) => sum + (f.each ?? 0), 0)
  const each = planning.reduce(
    (sum, p) => ({ min: sum.min + p.usd.min, max: sum.max + p.usd.max }),
    { min: 0, max: 0 },
  )

  return {
    checked: PRICE_CHECKED_ISO,
    fees,
    feeTotal: fees.length && visitor ? { each: feeEach, party: feeEach * partySize } : null,
    planning,
    planningTotal: planning.length
      ? { each, party: { min: each.min * partySize, max: each.max * partySize } }
      : null,
    unpriced,
    fares: transportFares.filter((fare) =>
      items.some((i) => {
        const d = i.kind === 'destination' ? getDestination(i.slug) : undefined
        const hub = d && hubFor(d)
        return !!hub && hub !== 'kathmandu' && fare.between.includes(hub)
      }),
    ),
  }
}
