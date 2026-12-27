import { feeSentence, needsNoPermit } from '@/lib/permitText'
import type { Destination } from '@/data/types'
import { admissionPrices, foreignEntryFee, PRICE_CHECKED_ISO } from '@/data/travelPrices'
import { formatVerified } from '@/lib/trust'

/**
 * Trip-readiness logic: turns a chosen destination (plus an optional travel
 * month) into a tailored, checkable pre-departure list — permits, the guide
 * rule, altitude and insurance, timing, money and packing.
 *
 * Honesty: every fact here is either read from the destination's own data
 * (permits, best season, altitude) or is well-established, date-stamped travel
 * guidance. Permit fees and rules change; the UI tells travellers to confirm
 * with the Nepal Tourism Board or a licensed agency. Nothing is invented.
 */

export interface ReadyItem {
  /** Stable id used to persist the checked state. */
  id: string
  label: string
  detail?: string
}

export interface ReadySection {
  id: string
  title: string
  items: ReadyItem[]
}

export type SeasonFit = 'ideal' | 'shoulder' | 'off' | 'year-round' | 'unknown'

export const MONTH_LABELS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

const MONTH_TOKENS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']

/**
 * Parse a `bestSeason` string (e.g. "Mar–May, Sep–Nov", "Oct–May",
 * "Year-round") into the set of 1-based month numbers it covers. Wrapping
 * ranges (Oct–May) are expanded across the year end. Parenthetical notes are
 * ignored. Returns an empty set when nothing parseable is found.
 */
export function parseSeasonMonths(bestSeason?: string): Set<number> {
  const months = new Set<number>()
  if (!bestSeason) return months
  const text = bestSeason.toLowerCase()
  if (text.includes('year-round') || text.includes('year round')) {
    for (let m = 1; m <= 12; m += 1) months.add(m)
    // fall through so an explicit peak range can still register (harmless)
  }
  // Match "mon–mon" or "mon-mon" ranges first, then any standalone months.
  const rangeRe = /(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\s*[–-]\s*(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/g
  const consumed = new Set<number>()
  let match: RegExpExecArray | null
  while ((match = rangeRe.exec(text))) {
    const start = MONTH_TOKENS.indexOf(match[1]) + 1
    const end = MONTH_TOKENS.indexOf(match[2]) + 1
    let m = start
    // Walk forward, wrapping past December, until we pass `end`.
    for (let guard = 0; guard < 12; guard += 1) {
      months.add(m)
      consumed.add(m)
      if (m === end) break
      m = m === 12 ? 1 : m + 1
    }
  }
  // Standalone months not already part of a range (e.g. "…, Oct").
  const singleRe = /(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/g
  const rangesText = text.replace(rangeRe, '')
  while ((match = singleRe.exec(rangesText))) {
    months.add(MONTH_TOKENS.indexOf(match[1]) + 1)
  }
  return months
}

/**
 * How well a chosen month (1-based) fits the destination's best season.
 * `shoulder` means the month is directly adjacent to the ideal window.
 */
export function seasonFit(bestSeason: string | undefined, month: number | null): SeasonFit {
  if (month == null) return 'unknown'
  const months = parseSeasonMonths(bestSeason)
  if (months.size === 0) return 'unknown'
  if (months.size >= 12) return 'year-round'
  if (months.has(month)) return 'ideal'
  const prev = month === 1 ? 12 : month - 1
  const next = month === 12 ? 1 : month + 1
  if (months.has(prev) || months.has(next)) return 'shoulder'
  return 'off'
}

/** Parse "5,364m" / "3,210 m" into metres, or null when absent/unparseable. */
export function parseAltitudeM(maxAltitude?: string): number | null {
  if (!maxAltitude) return null
  const digits = maxAltitude.replace(/[,\s]/g, '').match(/(\d+)\s*m/i)
  if (!digits) return null
  const value = Number(digits[1])
  return Number.isFinite(value) ? value : null
}

/**
 * Restricted trekking areas where a licensed guide AND a government-registered
 * agency are mandatory, and a special restricted-area permit applies. Matched
 * loosely against slug, region and name.
 */
const RESTRICTED_KEYWORDS = [
  'upper-mustang', 'upper mustang', 'manaslu', 'tsum', 'nar-phu', 'nar phu', 'narphu',
  'dolpo', 'kanchenjunga', 'humla', 'simikot', 'limi', 'naar', 'rolwaling', 'restricted',
]

export function isRestricted(dest: Destination): boolean {
  const hay = `${dest.slug} ${dest.region} ${dest.name}`.toLowerCase()
  return RESTRICTED_KEYWORDS.some((k) => hay.includes(k))
}

export function isTrek(dest: Destination): boolean {
  return dest.category === 'Treks'
}

export type GuideLevel = 'mandatory-agency' | 'mandatory' | 'recommended' | 'optional'

export interface GuideRule {
  level: GuideLevel
  label: string
  detail: string
}

/**
 * The guide requirement, by area type. Nepal has required a licensed guide for
 * national-park trekking since 2023; restricted areas additionally require a
 * registered agency. Confirm current rules with the Nepal Tourism Board.
 */
export function guideRequirement(dest: Destination): GuideRule {
  if (isRestricted(dest)) {
    return {
      level: 'mandatory-agency',
      label: 'Licensed guide + registered agency (mandatory)',
      detail:
        'Restricted area: you must trek with a licensed guide through a government-registered agency and hold a special restricted-area permit.',
    }
  }
  if (dest.category === 'Treks') {
    return {
      level: 'mandatory',
      label: 'Licensed guide required',
      detail:
        'Since 2023, Nepal requires a licensed guide for trekking in its national parks and conservation areas. Book through a registered agency.',
    }
  }
  if (dest.category === 'Day Hikes') {
    return {
      level: 'recommended',
      label: 'Guide recommended',
      detail: 'Not legally required for most day hikes, but a local guide adds safety and context.',
    }
  }
  return {
    level: 'optional',
    label: 'Guide optional',
    detail: 'You can visit independently; a guide is optional.',
  }
}

export interface ReadySummary {
  dest: Destination
  altitudeM: number | null
  restricted: boolean
  trek: boolean
  guide: GuideRule
  fit: SeasonFit
}

export function summarize(dest: Destination, month: number | null): ReadySummary {
  return {
    dest,
    altitudeM: parseAltitudeM(dest.maxAltitude),
    restricted: isRestricted(dest),
    trek: isTrek(dest),
    guide: guideRequirement(dest),
    fit: seasonFit(dest.bestSeason, month),
  }
}

const HIGH_ALTITUDE_M = 3000
const AMS_ALTITUDE_M = 2500
const HARD_DIFFICULTY = new Set(['Challenging', 'Difficult', 'Extreme'])
/** Trek regions reached by a weather-dependent mountain flight. */
const FLY_IN_HINTS = ['everest', 'khumbu', 'dolpo', 'humla', 'simikot', 'juphal']

/**
 * Build the tailored, grouped readiness checklist for a destination and an
 * optional travel month. Item ids are stable so checked state can be persisted.
 */
export function buildReadiness(dest: Destination, month: number | null): ReadySection[] {
  const s = summarize(dest, month)
  const sections: ReadySection[] = []

  // ── Permits & entry ──
  const permitItems: ReadyItem[] = []
  const permits = dest.permits ?? []
  for (const p of permits) {
    permitItems.push({
      id: `permit-${slugify(p.name)}`,
      label: needsNoPermit(p.name) ? p.name : `Get your ${p.name}`,
      detail: [needsNoPermit(p.name) ? undefined : feeSentence(p.fees), p.note].filter(Boolean).join(' · ') || undefined,
    })
  }
  permitItems.push({
    id: 'guide',
    label: s.guide.label,
    detail: s.guide.detail,
  })
  if (s.trek) {
    permitItems.push({
      id: 'permit-photos',
      label: 'Carry 2–4 passport photos',
      detail: 'Needed when issuing trekking permits and TIMS.',
    })
  }
  sections.push({ id: 'permits', title: 'Permits & entry', items: permitItems })

  // ── Documents ──
  sections.push({
    id: 'documents',
    title: 'Documents',
    items: [
      { id: 'passport', label: 'Passport valid 6+ months beyond arrival' },
      {
        id: 'visa',
        label: 'Nepal visa — on arrival or online',
        detail: 'Visa on arrival at Kathmandu airport: bring USD cash and a passport photo, or apply online beforehand.',
      },
      {
        id: 'copies',
        label: 'Keep copies of passport, visa, insurance & permits',
        detail: 'Photos on your phone plus a printed set, stored separately.',
      },
    ],
  })

  // ── Health & altitude ──
  const health: ReadyItem[] = []
  if (s.trek) {
    const altLabel = s.altitudeM ? `${s.altitudeM.toLocaleString()}m` : 'high altitude'
    health.push({
      id: 'insurance',
      label: `Travel insurance covering trekking to ${altLabel} + helicopter evacuation`,
      detail: 'Confirm the policy covers your maximum altitude and emergency air rescue — standard policies often do not.',
    })
  } else {
    health.push({
      id: 'insurance',
      label: 'Travel insurance for the trip',
      detail: 'Cover medical care and trip disruption.',
    })
  }
  if (s.altitudeM != null && s.altitudeM >= HIGH_ALTITUDE_M) {
    health.push({
      id: 'acclimatise',
      label: 'Plan acclimatisation days — ascend slowly above 3,000m',
      detail: 'Build in rest days; "climb high, sleep low". Rushing the ascent is the main cause of altitude sickness.',
    })
  }
  if (s.altitudeM != null && s.altitudeM >= AMS_ALTITUDE_M) {
    health.push({
      id: 'ams',
      label: 'Know the signs of altitude sickness (AMS)',
      detail: 'Headache, nausea, dizziness — descend if symptoms worsen. Ask your doctor about Diamox.',
    })
  }
  if (dest.difficulty && HARD_DIFFICULTY.has(dest.difficulty)) {
    health.push({
      id: 'fitness',
      label: 'Train beforehand — cardio and hikes with a loaded pack',
      detail: `This route is rated ${dest.difficulty.toLowerCase()}; long days on steep ground are common.`,
    })
  }
  health.push({
    id: 'firstaid',
    label: 'Pack a basic first-aid kit and personal medication',
    detail: s.trek ? 'Include blister care, rehydration salts and any altitude medication advised by your doctor.' : 'Include any personal medication and basics.',
  })
  sections.push({ id: 'health', title: 'Health & altitude', items: health })

  // ── Timing & weather ──
  const timing: ReadyItem[] = []
  if (dest.bestSeason) {
    timing.push({
      id: 'season',
      label: `Best season: ${dest.bestSeason}`,
      detail: seasonFitDetail(s.fit, month),
    })
  }
  const flyIn = FLY_IN_HINTS.some((h) => `${dest.region} ${dest.startPoint ?? ''} ${dest.slug}`.toLowerCase().includes(h))
  if (flyIn) {
    timing.push({
      id: 'buffer',
      label: 'Build in buffer days for mountain flights',
      detail: 'Flights to/from mountain airstrips (e.g. Lukla) are weather-dependent and are often delayed or cancelled.',
    })
  }
  if (timing.length) sections.push({ id: 'timing', title: 'Timing & weather', items: timing })

  // ── Money & connectivity ──
  const money: ReadyItem[] = []
  money.push(
    s.trek
      ? {
          id: 'cash',
          label: 'Carry enough NPR cash for the trail',
          detail: 'ATMs are scarce or absent on trekking routes, and teahouses are cash-only — withdraw in Kathmandu or Pokhara.',
        }
      : {
          id: 'cash',
          label: 'Carry some Nepali rupees (NPR)',
          detail: 'Cards are accepted in cities but not everywhere; keep cash for taxis, entry fees and small shops.',
        },
  )
  const fee = admissionPrices.find((p) => p.slug === dest.slug)
  money.push({
    id: 'budget',
    label: 'Work out your daily budget',
    detail: [
      'Daily costs: Price not listed. Check current rates for stays, food and transport.',
      fee && `Entry fee: ${foreignEntryFee(fee)} (Nepal Tourism Board, checked ${formatVerified(PRICE_CHECKED_ISO)}).`,
    ].filter(Boolean).join(' '),
  })
  money.push({
    id: 'sim',
    label: 'Get a local SIM (Ncell or Nepal Telecom)',
    detail: 'Buy at the airport or in town with your passport for affordable data.',
  })
  if (s.trek) {
    money.push({
      id: 'powerbank',
      label: 'Bring a power bank',
      detail: 'Teahouse charging is paid, slow and not always available at altitude.',
    })
  }
  sections.push({ id: 'money', title: 'Money & connectivity', items: money })

  // ── Culture & packing ──
  const packing: ReadyItem[] = [
    {
      id: 'dress',
      label: 'Dress modestly at temples and villages',
      detail: 'Cover shoulders and knees; remove shoes and leather before entering shrines.',
    },
    {
      id: 'water',
      label: 'Plan safe water — bottle + purification',
      detail: 'Avoid unboiled tap water; use tablets, a filter or a SteriPen and refill rather than buying plastic.',
    },
  ]
  if (s.trek) {
    packing.unshift({
      id: 'layers',
      label: 'Pack layers, broken-in boots and a warm down jacket',
      detail: 'Temperatures swing from warm valleys to freezing passes; break boots in before you fly.',
    })
    packing.push({
      id: 'packlight',
      label: 'Pack light — every extra kilo counts on the climb',
      detail: 'Porters and flights have weight limits; take only what you need.',
    })
    packing.push({
      id: 'sun',
      label: 'Sun protection for altitude',
      detail: 'High-SPF sunscreen, lip balm, sunglasses and a sun hat — UV is intense up high.',
    })
  }
  sections.push({ id: 'packing', title: 'Culture & packing', items: packing })

  return sections
}

function seasonFitDetail(fit: SeasonFit, month: number | null): string | undefined {
  if (month == null) return undefined
  const name = MONTH_LABELS[month - 1]
  switch (fit) {
    case 'ideal':
      return `${name} is within the ideal window.`
    case 'shoulder':
      return `${name} is just outside the ideal window — workable, but expect more variable conditions.`
    case 'off':
      return `${name} is outside the recommended season — expect poorer conditions (cold, snow, monsoon haze or closures).`
    case 'year-round':
      return `Good to visit year-round, including ${name}.`
    default:
      return undefined
  }
}

/** All item ids across the built sections, for progress totals. */
export function allItemIds(sections: ReadySection[]): string[] {
  return sections.flatMap((s) => s.items.map((i) => i.id))
}

function slugify(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}
