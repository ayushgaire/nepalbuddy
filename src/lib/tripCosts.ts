// What a trip's stops cost, kept to figures with a named source and a date we
// checked it. Anything else is "price not listed"; travellers can add their own
// estimates (lib/tripBudget), which are never mixed with these.

import { getDestination } from '@/data/destinations'
import {
  admissionPrices, transportFares, travelerCategories, PRICE_CHECKED_ISO, type TravelerCategory,
} from '@/data/travelPrices'
import { resolveItem, type CatalogItem, type ItemKind } from '@/lib/catalog'
import { hubFor } from '@/lib/destinationHub'

export interface FeeLine {
  slug: string
  name: string
  /** NPR per person for the chosen visitor type; null until one is chosen. */
  each: number | null
  allRates: string
  source: string
}

export interface CostStop {
  key: string
  name: string
  href?: string
  /** True when a verified entry fee is listed for this stop. */
  hasFee: boolean
  note: string
}

export interface TripCosts {
  checked: string
  fees: FeeLine[]
  /** Per person, then for the whole party. Null until a visitor type is chosen. */
  feeTotal: { each: number; party: number } | null
  stops: CostStop[]
  fares: (typeof transportFares)[number][]
}

export const npr = (n: number) => `NPR ${n.toLocaleString('en-US')}`

export const feeRates = (fee: (typeof admissionPrices)[number]) =>
  travelerCategories.map((c) => `${c.label}: ${npr(fee[c.id])}`).join(' · ')

/** Each stop once, in the order first seen. */
export function uniqueStops(stops: readonly { kind: ItemKind; slug: string }[]): CatalogItem[] {
  const seen = new Map<string, CatalogItem>()
  for (const s of stops) {
    const item = resolveItem(s.kind, s.slug)
    if (item) seen.set(`${s.kind}:${s.slug}`, item)
  }
  return [...seen.values()]
}

const NOT_LISTED: Record<ItemKind, string> = {
  destination: 'Price not listed.',
  hotel: 'Price not listed. Ask the property.',
  activity: 'Price not listed. Ask the operator.',
}

export function tripCosts(
  stops: readonly { kind: ItemKind; slug: string }[],
  partySize: number,
  visitor: TravelerCategory | '',
): TripCosts {
  const items = uniqueStops(stops)
  const feeFor = (item: CatalogItem) =>
    item.kind === 'destination' ? admissionPrices.find((p) => p.slug === item.slug) : undefined

  const fees = items.flatMap<FeeLine>((item) => {
    const fee = feeFor(item)
    if (!fee) return []
    return [{
      slug: item.slug,
      name: item.name,
      each: visitor ? fee[visitor] : null,
      allRates: feeRates(fee),
      source: fee.source,
    }]
  })
  const feeEach = fees.reduce((sum, f) => sum + (f.each ?? 0), 0)

  return {
    checked: PRICE_CHECKED_ISO,
    fees,
    feeTotal: fees.length && visitor ? { each: feeEach, party: feeEach * partySize } : null,
    stops: items.map((item) => ({
      key: `${item.kind}:${item.slug}`,
      name: item.name,
      href: item.href,
      hasFee: !!feeFor(item),
      note: feeFor(item) ? 'Verified entry fee listed above. Other costs not listed.' : NOT_LISTED[item.kind],
    })),
    fares: transportFares.filter((fare) =>
      items.some((i) => {
        const d = i.kind === 'destination' ? getDestination(i.slug) : undefined
        const hub = d && hubFor(d)
        return !!hub && hub !== 'kathmandu' && fare.between.includes(hub)
      }),
    ),
  }
}
