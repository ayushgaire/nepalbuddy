// The one list of permit and park fees the site shows. Restricted-area fees are
// the Department of Immigration's (the office that issues those permits); park,
// conservation-area and TIMS fees are the Nepal Tourism Board's. A permit with
// no published figure has no `rule` and reads as not confirmed. `checked` in
// data/planningSources is the day we read each page.

import { SOURCES, type PlanningSource } from './planningSources'
import { admissionPrices } from './travelPrices'

export type Visitor = 'foreign' | 'saarc' | 'nepali'

export const VISITORS: { id: Visitor; label: string }[] = [
  { id: 'foreign', label: 'Foreign visitor (non-SAARC)' },
  { id: 'saarc', label: 'SAARC visitor' },
  { id: 'nepali', label: 'Nepali citizen' },
]

/** A restricted-area rate, per person in US dollars. */
export type RestrictedRate =
  | { per: 'day'; usd: number }
  | { per: 'week'; usd: number; extra: { per: 'day' | 'week'; usd: number; afterWeeks: number } }
  /** One price covers the first `days` days. */
  | { per: 'block'; usd: number; days: number; extraPerDay: number }

export type FeeRule =
  /** A fixed amount in rupees per person. A missing visitor type is not published. */
  | { type: 'flat'; npr: Partial<Record<Visitor, number>> }
  /** `autumn` applies in September to November; `rest` in the other months. */
  | { type: 'restricted'; autumn: RestrictedRate; rest: RestrictedRate }

export interface PermitFee {
  name: string
  /** Absent when we have no published figure. */
  rule?: FeeRule
  source?: PlanningSource
  /** A short fact the traveller needs with this line. */
  note?: string
  /** Where the official pages disagree; shown wherever the fee is. */
  conflict?: string
  /** True when NTB says it may be paid at the entry point. */
  atGate?: boolean
}

const park = (name: string, foreign: number, saarc: number, nepali: number): PermitFee => ({
  name,
  rule: { type: 'flat', npr: { foreign, saarc, nepali } },
  source: SOURCES.parkFees,
  note: 'Per person per entry. Free under age 10.',
  atGate: true,
})

const same = (rate: RestrictedRate) => ({ type: 'restricted' as const, autumn: rate, rest: rate })

const weekThenDay = (usd: number, extraUsd: number): RestrictedRate => ({
  per: 'week',
  usd,
  extra: { per: 'day', usd: extraUsd, afterWeeks: 1 },
})

const restricted = (name: string, rule: FeeRule, extra?: Pick<PermitFee, 'note' | 'conflict'>): PermitFee => ({
  name,
  rule,
  source: SOURCES.restricted,
  ...extra,
})

const chitwan = admissionPrices.find((p) => p.slug === 'chitwan-national-park')!

export const PERMIT_FEES = {
  tims: {
    name: 'TIMS card',
    rule: { type: 'flat', npr: { foreign: 2000, saarc: 1000 } },
    source: SOURCES.tims,
    note: 'Issued through a registered trekking agency.',
  },
  'sagarmatha-np': park('Sagarmatha National Park entry', 3000, 1500, 100),
  'langtang-np': park('Langtang National Park entry', 3000, 1500, 100),
  'makalu-barun-np': park('Makalu Barun National Park entry', 3000, 1500, 100),
  'rara-np': park('Rara National Park entry', 3000, 1500, 100),
  'shey-phoksundo-np': park('Shey Phoksundo National Park entry', 3000, 1500, 100),
  'khaptad-np': park('Khaptad National Park entry', 3000, 1500, 100),
  'chitwan-np': park('Chitwan National Park entry', chitwan.foreign, chitwan.saarc, chitwan.nepali),
  dhorpatan: park('Dhorpatan Hunting Reserve entry', 3000, 1500, 100),
  'shivapuri-np': park('Shivapuri Nagarjun National Park entry', 1000, 600, 100),
  acap: park('Annapurna Conservation Area entry', 3000, 1000, 100),
  mcap: park('Manaslu Conservation Area entry', 3000, 1000, 100),
  kcap: park('Kanchenjunga Conservation Area entry', 2000, 500, 100),
  'khumbu-local': {
    name: 'Khumbu Pasang Lhamu municipality fee',
    note: 'NTB’s revised TIMS provision lists Everest routes as needing a licensed guide and a TIMS card; this municipal fee is separate, collected at Lukla or Monjo. We found no official notice of its amount and cannot confirm whether it replaces TIMS in practice — carry cash and ask your agency.',
    atGate: true,
  },
  'manaslu-rap': restricted('Manaslu restricted area permit', {
    type: 'restricted',
    autumn: weekThenDay(100, 15),
    rest: weekThenDay(75, 10),
  }),
  'tsum-rap': restricted('Tsum Valley restricted area permit', {
    type: 'restricted',
    autumn: weekThenDay(40, 7),
    rest: weekThenDay(30, 7),
  }),
  'nar-phu-rap': restricted(
    'Nar Phu restricted area permit',
    { type: 'restricted', autumn: weekThenDay(100, 15), rest: weekThenDay(75, 15) },
    { note: 'For the Narpa and Nasho rural municipalities, Manang district.' },
  ),
  'mustang-rap': restricted('Upper Mustang restricted area permit', same({ per: 'day', usd: 50 })),
  'upper-dolpo-rap': restricted(
    'Upper Dolpo restricted area permit',
    same({ per: 'block', usd: 500, days: 10, extraPerDay: 50 }),
    { conflict: 'The Nepal Tourism Board page shows USD 50 a day instead. We use the Immigration Department figure; confirm with your agency.' },
  ),
  'lower-dolpo-rap': restricted('Lower Dolpo restricted area permit', same(weekThenDay(20, 5)), {
    conflict: 'The Nepal Tourism Board page shows USD 5 a week, not a day, after the first week. Confirm with your agency.',
  }),
  'humla-rap': restricted('Humla restricted area permit', same(weekThenDay(50, 10))),
  'kanchenjunga-rap': restricted(
    'Kanchenjunga restricted area permit',
    same({ per: 'week', usd: 20, extra: { per: 'week', usd: 25, afterWeeks: 4 } }),
    { note: 'Listed by the Taplejung rural municipalities.' },
  ),
  'makalu-rap': restricted(
    'Makalu restricted area permit',
    same({ per: 'week', usd: 20, extra: { per: 'week', usd: 25, afterWeeks: 4 } }),
  ),
} satisfies Record<string, PermitFee>

export type PermitId = keyof typeof PERMIT_FEES
