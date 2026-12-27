// Which permits and entry tickets the trip's destinations list. A destination
// with nothing on file is reported as unknown, never as "no permit needed".
// A fee is shown only when data/permitFees holds it with a source and the date
// it was checked.

import { permits } from '@/data/permits'
import { getDestination } from '@/data/destinations'
import type { PermitId } from '@/data/permitFees'
import { permitFeeTexts, visaFeeText, type FeeText } from '@/lib/permitText'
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

/* One record can name two permits (MCAP + ACAP); their fees read as one line. */
function verifiedFee(texts: FeeText[]): VerifiedFee | undefined {
  const known = texts.filter((f) => f.source)
  const source = known[0]?.source
  return source && {
    text: known.map((f) => (known.length > 1 ? `${f.name}: ${f.text}` : f.text)).join(' · '),
    source: { name: source.name, url: source.url },
    checked: source.checked,
  }
}

const lineFor = (name: string, ids: PermitId[] | undefined): PermitLine => {
  const known = permits.find((p) => p.name === name || p.slug === SAME_AS[name])
  const texts = permitFeeTexts(ids)
  return {
    name,
    fee: verifiedFee(texts),
    notes: texts.flatMap((f) => f.conflict ?? []),
    places: [],
    issuedBy: known?.issuedBy,
    link: known && PERMIT_LINKS[known.slug],
  }
}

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
      ? relatedPermits(dest)?.list.map((p) => ({ name: p.name, fees: p.fees, note: p.requiredFor }))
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
      const line = lines.get(p.name) ?? lineFor(p.name, p.fees)
      lines.set(p.name, {
        ...line,
        notes: add(line.notes, p.note),
        places: add(line.places, place),
      })
    }
  }

  const visa = visaFeeText()

  return {
    lines: [...lines.values()],
    none,
    unknown,
    visa: visaPermit && {
      name: visaPermit.name,
      fee: visa && verifiedFee([visa]),
      notes: [visaPermit.requiredFor],
      places: [],
      issuedBy: visaPermit.issuedBy,
      link: PERMIT_LINKS.visa,
    },
  }
}
