// Journeys: ready-made routes (src/data/starterTrips.ts) seen as a trip on a
// map. Everything here is derived from data already in the repo — no invented
// times, prices or places. Transport modes are read from each day's own
// transfer note, so a leg only says "flight" when the route itself says so.

import { starterTrips, type StarterTrip } from '@/data/starterTrips'
import { getDestination, distanceKm } from '@/data/destinations'
import { hotels } from '@/data/hotels'
import { activities } from '@/data/activities'
import { agencies } from '@/data/agencies'
import type { Activity, Agency, Category, Destination, Hotel } from '@/data/types'

export type JourneyTheme = 'mountains' | 'wildlife' | 'heritage' | 'lakes'
export type LengthBucket = 'short' | 'week' | 'long'
export type LegMode = 'flight' | 'bus' | 'jeep' | 'drive' | 'walk' | 'boat' | 'cable'

export const THEME_LABEL: Record<JourneyTheme, string> = {
  mountains: 'Mountains & treks',
  wildlife: 'Jungle & wildlife',
  heritage: 'Temples & old towns',
  lakes: 'Lakes & easy escapes',
}

/** Nepali label shown beside each theme, for Nepali-speaking travellers. */
export const THEME_LABEL_NE: Record<JourneyTheme, string> = {
  mountains: 'हिमाल र पदयात्रा',
  wildlife: 'जंगल र वन्यजन्तु',
  heritage: 'मन्दिर र पुराना सहर',
  lakes: 'ताल र आराम',
}

/** One colour per theme, shared by map dots, chips and the finder. */
export const THEME_COLOR: Record<JourneyTheme, string> = {
  mountains: '#2b3f57',
  wildlife: '#7a6a52',
  heritage: '#5c4033',
  lakes: '#5f87a6',
}

export const LENGTH_LABEL: Record<LengthBucket, string> = {
  short: '1–4 days',
  week: '5–9 days',
  long: '10+ days',
}

const THEME_BY_CATEGORY: Record<Category, JourneyTheme> = {
  Treks: 'mountains',
  'Day Hikes': 'mountains',
  // Sunrise viewpoints (Nagarkot, Sarangkot, Kanyam) are easy escapes, not treks.
  Viewpoints: 'lakes',
  'Wildlife & Safari': 'wildlife',
  'Heritage & Cities': 'heritage',
  'Religious Sites': 'heritage',
  Lakes: 'lakes',
  Waterfalls: 'lakes',
  Caves: 'lakes',
  Adventure: 'lakes',
}

export interface JourneyStop {
  slug: string
  dest: Destination
  /** 0-based day index. */
  day: number
  /** 1-based number shown on the map pin. */
  n: number
  lat?: number
  lng?: number
}

export interface Journey {
  trip: StarterTrip
  stops: JourneyStop[]
  mapped: JourneyStop[]
  theme: JourneyTheme
  length: LengthBucket
  days: number
  /** Straight-line distance across mapped stops in order (km), rounded. */
  spanKm: number
  /** Highest altitude mentioned on any stop, in metres, if the data has one. */
  topAltitude?: number
  modes: LegMode[]
  province?: string
}

const PROVINCES = ['Koshi', 'Madhesh', 'Bagmati', 'Gandaki', 'Lumbini', 'Karnali', 'Sudurpashchim']

/** Parse "5,364 m" / "5364m" / "4,130 m (ABC)" → 5364. */
export function metres(text?: string): number | undefined {
  if (!text) return undefined
  const m = text.replace(/,/g, '').match(/(\d{3,4})\s*m\b/)
  return m ? Number(m[1]) : undefined
}

/** Transport modes a day's own transfer note talks about, in reading order. */
export function legModes(transfer?: string): LegMode[] {
  if (!transfer) return []
  const t = transfer.toLowerCase()
  const found: Array<[number, LegMode]> = []
  const test = (mode: LegMode, re: RegExp) => {
    const i = t.search(re)
    if (i >= 0) found.push([i, mode])
  }
  test('flight', /\bfl(y|ies|ight|ights|own)\b/)
  test('bus', /\bbus(es)?\b|tourist coach/)
  test('jeep', /\bjeeps?\b|4wd|4x4/)
  test('drive', /\bdrive|driving|\bcar\b|taxi|private vehicle|local vehicle|shared vehicle/)
  test('walk', /\bwalk|\btrek|\bhike|on foot/)
  test('boat', /\bboat|canoe|raft/)
  test('cable', /cable car/)
  return found.sort((a, b) => a[0] - b[0]).map(([, m]) => m)
}

export const MODE_LABEL: Record<LegMode, string> = {
  flight: 'Flight',
  bus: 'Bus',
  jeep: 'Jeep',
  drive: 'Drive',
  walk: 'On foot',
  boat: 'Boat',
  cable: 'Cable car',
}

function themeOf(stops: JourneyStop[], title: string): JourneyTheme {
  // A route with a trek on it is a mountain journey, whatever towns it passes.
  // Some treks only stop at villages in our data, so the title counts too.
  if (stops.some((s) => s.dest.category === 'Treks') || /\b(trek|circuit)\b/i.test(title)) return 'mountains'
  const count: Record<JourneyTheme, number> = { mountains: 0, wildlife: 0, heritage: 0, lakes: 0 }
  for (const s of stops) count[THEME_BY_CATEGORY[s.dest.category] ?? 'heritage']++
  const order: JourneyTheme[] = ['wildlife', 'mountains', 'heritage', 'lakes']
  return order.reduce((best, t) => (count[t] > count[best] ? t : best), order[0])
}

function lengthOf(days: number): LengthBucket {
  if (days <= 4) return 'short'
  if (days <= 9) return 'week'
  return 'long'
}

function build(trip: StarterTrip): Journey {
  const stops: JourneyStop[] = []
  const seen = new Set<string>()
  trip.days.forEach((day, i) => {
    for (const slug of day.stops) {
      const dest = getDestination(slug)
      if (!dest || seen.has(slug)) continue
      seen.add(slug)
      stops.push({ slug, dest, day: i, n: stops.length + 1, lat: dest.lat, lng: dest.lng })
    }
  })
  const mapped = stops.filter((s) => s.lat != null && s.lng != null)
  let span = 0
  for (let i = 1; i < mapped.length; i++) {
    span += distanceKm([mapped[i - 1].lat!, mapped[i - 1].lng!], [mapped[i].lat!, mapped[i].lng!])
  }
  const alts = stops.map((s) => metres(s.dest.maxAltitude)).filter((n): n is number => n != null)
  const modes = Array.from(new Set(trip.days.flatMap((d) => legModes(d.transfer))))
  const province = PROVINCES.find((p) => trip.region.includes(p))
  return {
    trip,
    stops,
    mapped,
    theme: trip.theme ?? themeOf(stops, trip.title),
    length: lengthOf(trip.days.length),
    days: trip.days.length,
    spanKm: Math.round(span),
    topAltitude: alts.length ? Math.max(...alts) : undefined,
    modes,
    province,
  }
}

export const journeys: Journey[] = starterTrips.map(build).filter((j) => j.stops.length > 0)

export function getJourney(id?: string | null): Journey | undefined {
  return id ? journeys.find((j) => j.trip.id === id) : undefined
}

/** Google Maps directions for the whole route (stops in order, max 9 waypoints). */
export function routeMapsUrl(stops: JourneyStop[]): string | undefined {
  const pts = stops.filter((s) => s.lat != null && s.lng != null)
  if (!pts.length) return undefined
  const ll = (s: JourneyStop) => `${s.lat},${s.lng}`
  if (pts.length === 1) return `https://www.google.com/maps/search/?api=1&query=${ll(pts[0])}`
  const origin = pts[0]
  const dest = pts[pts.length - 1]
  const mid = pts.slice(1, -1).slice(0, 9)
  const params = new URLSearchParams({ api: '1', origin: ll(origin), destination: ll(dest) })
  if (mid.length) params.set('waypoints', mid.map(ll).join('|'))
  return `https://www.google.com/maps/dir/?${params.toString()}`
}

/** Google Maps pin for one stop. */
export function stopMapsUrl(stop: JourneyStop): string | undefined {
  if (stop.lat == null || stop.lng == null) return undefined
  return `https://www.google.com/maps/search/?api=1&query=${stop.lat},${stop.lng}`
}

const STOPWORDS = new Set([
  'tonight', 'base', 'bazaar', 'village', 'valley', 'area', 'town', 'city', 'lodge', 'lodges',
  'teahouse', 'teahouses', 'homestay', 'homestays', 'camp', 'hotel', 'near', 'with', 'from',
  'return', 'or', 'and', 'the', 'national', 'park', 'province', 'region', 'lake', 'lakes',
  'lakeside', 'trek', 'trekking', 'circuit', 'hill', 'hills', 'peak', 'durbar', 'square',
  'temple', 'mountain', 'view', 'river', 'east', 'west', 'eastern', 'western', 'central',
  'climb', 'stupa', 'koshi', 'gandaki', 'bagmati', 'lumbini', 'karnali', 'madhesh',
  'sudurpashchim', 'foothills', 'rim', 'wildlife', 'reserve', 'museum', 'cultural', 'dham',
  'corridor', 'community', 'resort', 'terai',
])

const SPELLING: Record<string, string> = { bardia: 'bardiya', janakpur: 'janakpurdham' }

function tokens(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[()·,/&–-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 3 && !STOPWORDS.has(w))
    // Spellings drift between sources, so a few known variants are unified.
    .map((w) => SPELLING[w] ?? w)
}

/* A listing "names" a word only as a whole word: "dham" must not match
   "Janakpurdham", nor "patan" match a Pokhara street called Shanti Patan
   when the route never goes to Pokhara (see TOWNS below). */
const wordIn = (text: string, w: string) => new RegExp(`(^|[^a-z])${w}([^a-z]|$)`).test(text)

/* Main tourist towns a listing's location can name (towns, not districts). A listing whose location names one
   of these that the route or place does not, sits somewhere else. */
const TOWNS = [
  'kathmandu', 'pokhara', 'chitwan', 'bhaktapur', 'lalitpur', 'janakpurdham', 'bardiya',
  'ilam', 'mustang', 'dhulikhel', 'nagarkot', 'bandipur', 'sauraha', 'jomsom',
]

function names(loc: string, words: Set<string>): boolean {
  const l = loc.toLowerCase()
  if (!Array.from(words).some((w) => wordIn(l, w))) return false
  const elsewhere = TOWNS.filter((t) => wordIn(l, t) && !words.has(t))
  const here = TOWNS.filter((t) => wordIn(l, t) && words.has(t))
  return !(elsewhere.length && !here.length)
}

/**
 * Stays from the vetted hotels list whose location names a place on this route
 * (a night's base, a stop or the route's region). Text match only — hotels have
 * no coordinates — so it errs towards fewer, surer matches.
 */
export function staysFor(j: Journey, limit = 4): Hotel[] {
  const words = new Set<string>()
  for (const d of j.trip.days) if (d.base) tokens(d.base).forEach((w) => words.add(w))
  for (const s of j.stops) tokens(s.dest.shortName ?? s.dest.name).forEach((w) => words.add(w))
  tokens(j.trip.region).forEach((w) => words.add(w))
  if (!words.size) return []
  const hit = hotels.filter((h) => names(h.location, words))
  return hit.slice(0, limit)
}

/**
 * Stays and things to do whose location names this place or its area. Text
 * match only, like staysFor: listings have no coordinates, so it keeps to
 * words that name a place.
 */
export function listingsNear(dest: Destination, limit = 4): { stays: Hotel[]; things: Activity[] } {
  const own = new Set(tokens(dest.shortName ?? dest.name))
  const name = (dest.shortName ?? dest.name).toLowerCase()
  if (/^[a-z]{4,}$/.test(name)) own.add(name)
  const area = new Set(tokens(dest.region))
  if (!own.size && !area.size) return { stays: [], things: [] }
  // Listings that name the place itself come before ones that only share its area.
  const both = new Set([...own, ...area])
  const score = (loc: string) => {
    if (!names(loc, both)) return 0
    const l = loc.toLowerCase()
    return Array.from(own).some((w) => wordIn(l, w)) ? 2 : 1
  }
  const pick = <T extends { location: string }>(list: T[]) =>
    list
      .map((x) => ({ x, s: score(x.location) }))
      .filter((r) => r.s > 0)
      .sort((a, b) => b.s - a.s)
      .slice(0, limit)
      .map((r) => r.x)
  return { stays: pick(hotels), things: pick(activities) }
}

/** Trek agencies whose route tags name this place's area, best match first. */
export function agenciesFor(dest: Destination): Agency[] {
  const hay = `${dest.name} ${dest.region}`.toLowerCase().replace(/-/g, ' ')
  const fits = (t: string) => (t === 'Peak climbing' ? /\bpeak\b/i.test(dest.name) : hay.includes(t.toLowerCase()))
  return agencies.filter((a) => a.tags?.some(fits))
}

/** The other journeys most like this one (same theme first, then nearest length). */
export function similarJourneys(j: Journey, limit = 3): Journey[] {
  return journeys
    .filter((o) => o.trip.id !== j.trip.id)
    .sort((a, b) => {
      const ta = a.theme === j.theme ? 0 : 1
      const tb = b.theme === j.theme ? 0 : 1
      if (ta !== tb) return ta - tb
      return Math.abs(a.days - j.days) - Math.abs(b.days - j.days)
    })
    .slice(0, limit)
}

// ── Season fit ──────────────────────────────────────────────────────────────
// Reads the good-months window from the route's own "best season" note (its
// first sentence, which always states the window) and says whether a month is
// inside it. Returns undefined when the note gives no months we can read.

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']
const M = '\\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\\b'

/** 0-based months a route's best-season note recommends, or undefined. */
export function goodMonths(bestSeason?: string): Set<number> | undefined {
  if (!bestSeason) return undefined
  const first = bestSeason.split(/\.\s/)[0].toLowerCase()
  if (/^year-round|^all year/.test(first)) return new Set(MONTHS.map((_, i) => i))
  const out = new Set<number>()
  const re = new RegExp(`(?:mid-)?${M}\\s*(?:–|-|to)\\s*(?:mid-)?${M}|(?:mid-)?${M}`, 'g')
  for (const m of first.matchAll(re)) {
    if (m[1] && m[2]) {
      let a = MONTHS.indexOf(m[1])
      const b = MONTHS.indexOf(m[2])
      out.add(a)
      while (a !== b) {
        a = (a + 1) % 12
        out.add(a)
      }
    } else if (m[3]) {
      out.add(MONTHS.indexOf(m[3]))
    }
  }
  return out.size ? out : undefined
}

/** The current month in Nepal (0-based). */
export function nepalMonth(now = new Date()): number {
  const m = new Intl.DateTimeFormat('en-US', { month: 'numeric', timeZone: 'Asia/Kathmandu' }).format(now)
  return Number(m) - 1
}

export const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** 'good' if the month is in the route's window, 'off' if not, undefined if unknown. */
export function seasonFit(j: Journey, month = nepalMonth()): 'good' | 'off' | undefined {
  const good = goodMonths(j.trip.bestSeason)
  if (!good) return undefined
  return good.has(month) ? 'good' : 'off'
}
