// Which permits and entry tickets the trip's destinations list. A destination
// with nothing on file is reported as unknown, never as "no permit needed".
// A fee is shown only when we hold a source and the date it was checked; the
// undated amounts in the destination records are not repeated here.

import { permits } from '@/data/permits'
import { getDestination } from '@/data/destinations'
import { ARRIVAL_CHECKED_ISO, ARRIVAL_ESSENTIALS, ARRIVAL_STAGES } from '@/data/arrival'
import { admissionPrices, PRICE_CHECKED_ISO } from '@/data/travelPrices'
import { feeRates } from '@/lib/tripCosts'
import { PERMIT_LINKS, relatedPermits, visaPermit } from '@/lib/destinationHub'
import type { ItemKind } from '@/lib/catalog'

export interface VerifiedFee {
  text: string
  source: { name: string; url: string }
  checked: string
}

export interface PermitLine {
  name: string
  /** Absent means "price not listed". */
  fee?: VerifiedFee
  notes: string[]
  places: string[]
  issuedBy?: string
  link?: { label: string; url: string }
}

export interface TripPermits {
  lines: PermitLine[]
  /** Destinations whose record says no permit is needed, in its own words. */
  none: { place: string; says: string }[]
  /** Destinations with no permit information at all. */
  unknown: string[]
  visa?: PermitLine
}

/* Destination records that word a permit differently from data/permits. */
const SAME_AS: Record<string, string> = { 'Upper Dolpo Restricted Permit': 'dolpo-rap' }

/* Permits whose fee is among the entry fees we have checked. */
const CHECKED_FEE: Record<string, string> = { 'Chitwan National Park Entry': 'chitwan-national-park' }

function verifiedFee(name: string): VerifiedFee | undefined {
  const fee = admissionPrices.find((p) => p.slug === CHECKED_FEE[name])
  return fee && {
    text: feeRates(fee),
    source: { name: 'Nepal Tourism Board', url: fee.source },
    checked: PRICE_CHECKED_ISO,
  }
}

function visaFee(): VerifiedFee | undefined {
  const stage = ARRIVAL_STAGES.find((s) => s.title === 'Visa on arrival')
  const quick = ARRIVAL_ESSENTIALS.find((e) => e.label === 'Visa on arrival')
  return stage && quick && {
    text: `${quick.value} (${quick.note.replace(/\.$/, '')})`,
    source: { name: stage.source, url: stage.url },
    checked: ARRIVAL_CHECKED_ISO,
  }
}

const lineFor = (name: string): PermitLine => {
  const known = permits.find((p) => p.name === name || p.slug === SAME_AS[name])
  return {
    name,
    fee: verifiedFee(name),
    notes: [],
    places: [],
    issuedBy: known?.issuedBy,
    link: known && PERMIT_LINKS[known.slug],
  }
}

/* Some notes carry an amount of their own; those are undated too. */
const hasAmount = (note?: string) => /NPR|USD|\$/.test(note ?? '')

const add = (list: string[], value?: string) => (value && !list.includes(value) ? [...list, value] : list)

export function tripPermits(stops: readonly { kind: ItemKind; slug: string }[]): TripPermits {
  const lines = new Map<string, PermitLine>()
  const none: TripPermits['none'] = []
  const unknown: string[] = []
  const slugs = new Set(stops.filter((s) => s.kind === 'destination').map((s) => s.slug))

  for (const slug of slugs) {
    const dest = getDestination(slug)
    if (!dest) continue
    const place = dest.shortName ?? dest.name
    // Chitwan's record carries no permit, but its park ticket is in data/permits.
    // (Pokhara's related list is only for people who trek on from there.)
    const listed = slug === 'chitwan-national-park'
      ? relatedPermits(dest)?.list.map((p) => ({ name: p.name, note: p.requiredFor }))
      : dest.permits
    if (!listed?.length) {
      unknown.push(place)
      continue
    }
    for (const p of listed) {
      if (p.name.startsWith('No ')) {
        none.push({ place, says: p.name })
        continue
      }
      const line = lines.get(p.name) ?? lineFor(p.name)
      lines.set(p.name, {
        ...line,
        notes: add(line.notes, hasAmount(p.note) ? undefined : p.note),
        places: add(line.places, place),
      })
    }
  }

  return {
    lines: [...lines.values()],
    none,
    unknown,
    visa: visaPermit && {
      name: visaPermit.name,
      fee: visaFee(),
      notes: [visaPermit.requiredFor],
      places: [],
      issuedBy: visaPermit.issuedBy,
      link: PERMIT_LINKS.visa,
    },
  }
}
