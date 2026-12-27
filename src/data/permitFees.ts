// Permit and park fees as the Nepal Tourism Board publishes them. These are the
// only fees the trek planner adds up; anything without a published figure has
// no `rule` and is shown as not confirmed. The NTB pages carry no publication
// date, so the date in data/planningSources is when we read them.

import { SOURCES, type PlanningSource } from './planningSources'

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

const restricted = (name: string, rule: FeeRule, note?: string): PermitFee => ({
  name,
  rule,
  source: SOURCES.restricted,
  note,
})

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
  'shivapuri-np': park('Shivapuri Nagarjun National Park entry', 1000, 600, 100),
  acap: park('Annapurna Conservation Area entry', 3000, 1000, 100),
  mcap: park('Manaslu Conservation Area entry', 3000, 1000, 100),
  kcap: park('Kanchenjunga Conservation Area entry', 2000, 500, 100),
  'khumbu-local': {
    name: 'Khumbu Pasang Lhamu municipality fee',
    note: 'We found no official notice of the amount. Ask your agency or at Lukla or Monjo, and carry cash for it.',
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
    'NTB lists this under the Narpa rural municipality, Manang district.',
  ),
  'mustang-rap': restricted('Upper Mustang restricted area permit', same({ per: 'day', usd: 50 })),
  'upper-dolpo-rap': restricted('Upper Dolpo restricted area permit', same({ per: 'day', usd: 50 })),
  'lower-dolpo-rap': restricted(
    'Lower Dolpo restricted area permit',
    same({ per: 'week', usd: 20, extra: { per: 'week', usd: 5, afterWeeks: 1 } }),
  ),
  'kanchenjunga-rap': restricted(
    'Kanchenjunga restricted area permit',
    same({ per: 'week', usd: 20, extra: { per: 'week', usd: 25, afterWeeks: 4 } }),
    'NTB lists this by the Taplejung rural municipalities.',
  ),
  'makalu-rap': restricted(
    'Makalu area restricted area permit',
    same({ per: 'week', usd: 20, extra: { per: 'week', usd: 25, afterWeeks: 4 } }),
  ),
} satisfies Record<string, PermitFee>

export type PermitId = keyof typeof PERMIT_FEES
