// Search & discovery over the real src/data catalogue (destinations, hotels,
// activities). Everything here is derived from existing content — no invented
// places, prices or inventory. Two layers:
//   • buildResultsHref — resolve a query + category into a real results route.
//   • askNepal — grounded natural-language discovery (rung 1: structured +
//     keyword, NO LLM), powering the Ask Nepal result board.

import { destinations } from '@/data/destinations'
import { hotels } from '@/data/hotels'
import { activities } from '@/data/activities'
import type { Category, Destination, Difficulty } from '@/data/types'

export type SearchCategory = 'All' | 'Treks' | 'Stays' | 'Experiences' | 'Tickets' | 'Transport'

/* ─────────────────────────── Result routes ───────────────────────────
   Keep the query and category in the URL so results pages can restore state and
   the browser Back button returns to the same search. An empty query opens the
   category's browse view. */

export function buildResultsHref(query: string, category: SearchCategory): string {
  const q = query.trim()
  const enc = encodeURIComponent(q)
  switch (category) {
    case 'Treks':
      return q ? `/explore?cat=Treks&q=${enc}` : '/explore?cat=Treks'
    case 'Stays':
      return q ? `/hotels?q=${enc}` : '/hotels'
    case 'Experiences':
      return q ? `/activities?q=${enc}` : '/activities'
    case 'All':
    default:
      return q ? `/explore?q=${enc}` : '/explore'
  }
}

/** Case-insensitive substring match over a destination/listing haystack. */
function matches(hay: string, q: string): boolean {
  return hay.toLowerCase().includes(q)
}

/* ═══════════════════════════════════════════════════════════════════════════
   Hero marketplace search — the category chips, quick shortcuts and typeahead
   suggestions behind the home hero's search box. Everything is derived from the
   existing src/data catalogue; categories without searchable inventory yet
   (Tickets, Transport) are declared as proposed and rendered disabled.
   ═══════════════════════════════════════════════════════════════════════════ */

export interface CategoryDef {
  key: SearchCategory
  label: string
  /** False = proposed category, shown but not selectable until inventory exists. */
  enabled: boolean
}

/** The chips in the hero search panel. Order matches the design. */
export const SEARCH_CATEGORIES: CategoryDef[] = [
  { key: 'All', label: 'All', enabled: true },
  { key: 'Treks', label: 'Treks', enabled: true },
  { key: 'Stays', label: 'Stays', enabled: true },
  { key: 'Experiences', label: 'Experiences', enabled: true },
  { key: 'Tickets', label: 'Tickets', enabled: false },
  { key: 'Transport', label: 'Transport', enabled: false },
]

export function placeholderFor(category: SearchCategory): string {
  switch (category) {
    case 'Treks':
      return 'Search treks — name, region, difficulty…'
    case 'Stays':
      return 'Search stays — hotels, lodges, a place…'
    case 'Experiences':
      return 'Search experiences — activity or place…'
    default:
      return 'Search places, treks, stays and more'
  }
}

/* Quick shortcuts — shown when the field is empty. Each resolves to a real
   result route (or the geolocation flow), so there are no dead chips. */

export interface Shortcut {
  label: string
  kind: 'nearby' | 'query'
  category?: SearchCategory
  query?: string
}

export const QUICK_SHORTCUTS: Shortcut[] = [
  { label: 'Search nearby', kind: 'nearby' },
  { label: 'Stays in Pokhara', kind: 'query', category: 'Stays', query: 'Pokhara' },
  { label: 'Experiences in Kathmandu', kind: 'query', category: 'Experiences', query: 'Kathmandu' },
  { label: 'Chitwan wildlife', kind: 'query', category: 'All', query: 'Chitwan' },
  { label: 'Everest treks', kind: 'query', category: 'Treks', query: 'Everest' },
]

/** Human label for the "See all … matching" row. */
export function resultsLabel(category: SearchCategory): string {
  switch (category) {
    case 'Treks':
      return 'treks'
    case 'Stays':
      return 'stays'
    case 'Experiences':
      return 'experiences'
    default:
      return 'results'
  }
}

/* Suggestions — while typing, match real catalog items scoped to the selected
   category. A specific item opens its own page; a trailing "See all … matching"
   row opens the filtered results list. */

export type SuggestionKind = 'detail' | 'results'

export interface Suggestion {
  id: string
  label: string
  sub: string
  /** Short type label shown on the row, e.g. "Trek", "Stay", "Activity". */
  type: string
  href: string
  kind: SuggestionKind
}

export function searchSuggestions(
  query: string,
  category: SearchCategory,
  limit = 6,
): Suggestion[] {
  const q = query.trim().toLowerCase()
  if (!q) return []

  const out: Suggestion[] = []

  const wantDestinations = category === 'All' || category === 'Treks'
  const wantStays = category === 'All' || category === 'Stays'
  const wantExperiences = category === 'All' || category === 'Experiences'

  if (wantDestinations) {
    const pool =
      category === 'Treks' ? destinations.filter((d) => d.category === 'Treks') : destinations
    for (const d of pool) {
      if (matches(`${d.name} ${d.shortName ?? ''} ${d.region} ${d.category}`, q)) {
        out.push({
          id: `dest-${d.slug}`,
          label: d.shortName ?? d.name,
          sub: d.region,
          type: d.category === 'Treks' ? 'Trek' : d.category,
          href: `/destinations/${d.slug}`,
          kind: 'detail',
        })
      }
    }
  }

  if (wantStays) {
    for (const h of hotels) {
      if (matches(`${h.name} ${h.location} ${h.category}`, q)) {
        out.push({
          id: `stay-${h.slug}`,
          label: h.name,
          sub: h.location,
          type: 'Stay',
          href: `/hotels#${h.slug}`,
          kind: 'detail',
        })
      }
    }
  }

  if (wantExperiences) {
    for (const a of activities) {
      if (matches(`${a.name} ${a.operator} ${a.location}`, q)) {
        out.push({
          id: `act-${a.slug}`,
          label: a.name,
          sub: `${a.operator} · ${a.location}`,
          type: 'Activity',
          href: `/activities#${a.slug}`,
          kind: 'detail',
        })
      }
    }
  }

  const trimmed = out.slice(0, limit)

  // Trailing row → the filtered results list for this query + category.
  trimmed.push({
    id: 'see-all',
    label: `See all ${resultsLabel(category)} matching “${query.trim()}”`,
    sub: '',
    type: '',
    href: buildResultsHref(query, category),
    kind: 'results',
  })

  return trimmed
}

/* ═══════════════════════════════════════════════════════════════════════════
   Ask Nepal — grounded discovery (rung 1: structured + keyword, NO LLM)

   Turns a natural-language query ("3 calm days near Pokhara under NPR 10k") into
   a visual result board over the REAL src/data catalogue. It parses intent into
   structured filters, scores destinations, and returns cards with an estimated
   budget, how well they fit the current season, and a Verified mark. It never
   invents a place, price or fact: no match → an honest empty result. This is the
   de-risked MVP from docs/REDESIGN-STRATEGY.md §6 — the AI compose layer (rung 3)
   can later sit ON TOP of exactly this retrieval without changing the UI.
   ═══════════════════════════════════════════════════════════════════════════ */

export type Mood = 'calm' | 'hard' | 'sacred' | 'wildlife' | 'lake' | 'hidden' | 'view'

export interface AskIntent {
  region?: string // canonical region label we recognised
  durationBucket?: 'weekend' | 'week' | 'long'
  dayCount?: number // explicit "N days" if given
  maxUsdPerDay?: number // budget cap, in USD/day (NPR converted at an indicative rate)
  budgetRaw?: string // how the user wrote the budget, for honest echo
  category?: 'Treks' | 'Stays' | 'Experiences'
  moods: Mood[]
  wantsInSeason: boolean // "good now", "right now", "this month", "in season"
}

export type SeasonFit = 'in' | 'shoulder' | 'off' | 'unknown'

export interface AskResultItem {
  slug: string
  name: string
  region: string
  category: Category
  href: string
  difficulty?: Difficulty
  durationDays?: string
  costPerDay?: { min: number; max?: number }
  seasonFit: SeasonFit
  bestSeason?: string
  gem?: boolean
}

export interface AskFollowup {
  label: string
  query: string
}

export interface AskResult {
  query: string
  intent: AskIntent
  /** One-line echo of what we understood — shown so the user can trust/correct it. */
  interpreted: string
  /** Small chips naming each structured filter we applied. */
  filtersApplied: string[]
  items: AskResultItem[]
  totalMatches: number
  /** Side counts so browsing paths stay visible (stays/experiences also matched). */
  alsoMatched: { stays: number; experiences: number }
  /** Indicative land-cost estimate for the matched set (never a live quote). */
  estBudget?: { perDayMin: number; perDayMax: number; tripMin?: number; tripMax?: number }
  followups: AskFollowup[]
  exploreHref: string
  empty: boolean
}

/* ── month / season helpers ── */
const MONTH: Record<string, number> = {
  jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6,
  jul: 7, aug: 8, sep: 9, sept: 9, oct: 10, nov: 11, dec: 12,
}

/** Parse a bestSeason string ("Mar–May, Sep–Nov" / "All year") into a month set. */
function seasonMonths(bestSeason?: string): Set<number> | null {
  if (!bestSeason) return null
  const s = bestSeason.toLowerCase()
  if (s.includes('all year') || s.includes('year-round') || s.includes('year round')) {
    return new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])
  }
  const months = new Set<number>()
  // ranges like "mar–may" / "sep-nov" (en-dash or hyphen)
  const rangeRe = /([a-z]{3,4})\s*[–-]\s*([a-z]{3,4})/g
  let m: RegExpExecArray | null
  const consumed: string[] = []
  while ((m = rangeRe.exec(s))) {
    const a = MONTH[m[1]]
    const b = MONTH[m[2]]
    if (a && b) {
      let i = a
      // inclusive, wrapping across the year end (e.g. Nov–Feb)
      for (let guard = 0; guard < 12; guard++) {
        months.add(i)
        if (i === b) break
        i = (i % 12) + 1
      }
      consumed.push(m[0])
    }
  }
  // standalone months not part of a range
  let rest = s
  for (const c of consumed) rest = rest.replace(c, ' ')
  const singleRe = /\b([a-z]{3,4})\b/g
  while ((m = singleRe.exec(rest))) {
    const n = MONTH[m[1]]
    if (n) months.add(n)
  }
  return months.size ? months : null
}

function fitFor(bestSeason: string | undefined, month: number): SeasonFit {
  const set = seasonMonths(bestSeason)
  if (!set) return 'unknown'
  if (set.has(month)) return 'in'
  const prev = ((month - 2 + 12) % 12) + 1
  const next = (month % 12) + 1
  if (set.has(prev) || set.has(next)) return 'shoulder'
  return 'off'
}

/* ── intent parsing ── */
const REGION_ALIASES: { canon: string; tokens: string[] }[] = [
  { canon: 'Everest / Khumbu', tokens: ['everest', 'khumbu', 'ebc', 'lukla', 'namche', 'gokyo'] },
  { canon: 'Annapurna', tokens: ['annapurna', 'pokhara', 'abc', 'poon hill', 'ghorepani', 'mustang', 'jomsom'] },
  { canon: 'Langtang', tokens: ['langtang', 'gosaikunda', 'helambu'] },
  { canon: 'Manaslu', tokens: ['manaslu', 'tsum'] },
  { canon: 'Kathmandu Valley', tokens: ['kathmandu', 'bhaktapur', 'patan', 'boudha', 'pashupatinath', 'nagarkot'] },
  { canon: 'Chitwan / Terai', tokens: ['chitwan', 'bardia', 'terai', 'lumbini', 'koshi'] },
  { canon: 'Far West', tokens: ['rara', 'dolpo', 'humla', 'far west'] },
]

function parseIntent(raw: string, month: number): AskIntent {
  const q = ` ${raw.toLowerCase()} `
  const moods: Mood[] = []
  const add = (m: Mood, re: RegExp) => { if (re.test(q)) moods.push(m) }
  add('calm', /\b(calm|relax|relaxed|easy|peaceful|chill|gentle|slow|quiet)\b/)
  add('hard', /\b(hard|tough|challenging|difficult|strenuous|epic|hardcore)\b/)
  add('sacred', /\b(spiritual|sacred|temple|temples|monaster\w*|pilgrim\w*|religious|stupa|meditat\w*)\b/)
  add('wildlife', /\b(wildlife|jungle|safari|rhino|tiger|bird\w*|elephant)\b/)
  add('lake', /\b(lake|lakes|boat\w*|row\w*)\b/)
  add('hidden', /\b(hidden|off.?grid|off.?the.?beaten|remote|secret|undiscovered|lesser.?known)\b/)
  add('view', /\b(view|views|sunrise|panorama\w*|viewpoint\w*)\b/)

  let region: string | undefined
  for (const r of REGION_ALIASES) {
    if (r.tokens.some((t) => q.includes(t))) { region = r.canon; break }
  }

  let category: AskIntent['category']
  if (/\b(stay|stays|hotel\w*|lodge\w*|resort\w*|guesthouse\w*)\b/.test(q)) category = 'Stays'
  else if (/\b(raft\w*|paraglid\w*|kayak\w*|bungee|zip.?line|canyon\w*|experience\w*|activit\w*)\b/.test(q)) category = 'Experiences'
  else if (/\b(trek\w*|hike\w*|hiking|trail\w*|walk\w*)\b/.test(q)) category = 'Treks'

  // duration
  let durationBucket: AskIntent['durationBucket']
  let dayCount: number | undefined
  const dayM = q.match(/\b(\d{1,2})\s*(day|days|night|nights)\b/)
  if (/\bweekend\b/.test(q)) durationBucket = 'weekend'
  else if (dayM) {
    dayCount = parseInt(dayM[1], 10)
    durationBucket = dayCount <= 3 ? 'weekend' : dayCount <= 9 ? 'week' : 'long'
  } else if (/\b(two weeks|2 weeks|fortnight)\b/.test(q)) { durationBucket = 'long'; dayCount = 14 }
  else if (/\b(a week|one week|1 week|week)\b/.test(q)) { durationBucket = 'week'; dayCount = 7 }

  // budget → USD/day (costPerDay in data is USD). NPR converted at an indicative rate.
  let maxUsdPerDay: number | undefined
  let budgetRaw: string | undefined
  const npr = q.match(/(?:npr|rs\.?|rupees?)\s*([\d,]+)\s*(k)?/) || q.match(/([\d,]+)\s*(k)?\s*(?:npr|rupees?)/)
  const usd = q.match(/\$\s*([\d,]+)\s*(k)?/) || q.match(/([\d,]+)\s*(k)?\s*(?:usd|dollars?|bucks)/)
  const toNum = (s: string, k?: string) => {
    const n = parseInt(s.replace(/,/g, ''), 10)
    return k ? n * 1000 : n
  }
  if (usd) { maxUsdPerDay = toNum(usd[1], usd[2]); budgetRaw = `$${toNum(usd[1], usd[2]).toLocaleString()}` }
  else if (npr) {
    const nprAmount = toNum(npr[1], npr[2])
    maxUsdPerDay = Math.round(nprAmount / 133) // indicative NPR→USD
    budgetRaw = `NPR ${nprAmount.toLocaleString()}`
  }
  // A large number almost certainly means a trip total, not a day-rate. If a day
  // count is known, divide it down; otherwise cap the implied day-rate so we
  // don't silently exclude everything.
  if (maxUsdPerDay && maxUsdPerDay > 150) {
    if (dayCount) maxUsdPerDay = Math.round(maxUsdPerDay / dayCount)
    else maxUsdPerDay = Math.round(maxUsdPerDay / 7)
  }

  const wantsInSeason = /\b(now|right now|this month|in season|good now|currently|these days)\b/.test(q)

  return { region, durationBucket, dayCount, maxUsdPerDay, budgetRaw, category, moods, wantsInSeason }
}

const BIG_REGIONS = ['everest', 'khumbu', 'annapurna', 'langtang', 'manaslu', 'kathmandu', 'pokhara', 'chitwan']

function scoreDestination(d: Destination, words: string[], intent: AskIntent, month: number): number {
  const hay = `${d.name} ${d.shortName ?? ''} ${d.region} ${d.category} ${d.tagline} ${(d.highlights ?? []).join(' ')}`.toLowerCase()
  let score = 0
  for (const w of words) if (w.length > 2 && hay.includes(w)) score += 1

  if (intent.region && (d.region.toLowerCase().includes(intent.region.split(' ')[0].toLowerCase()) ||
    REGION_ALIASES.find((r) => r.canon === intent.region)?.tokens.some((t) => hay.includes(t)))) score += 4

  for (const m of intent.moods) {
    if (m === 'calm' && (['Lakes', 'Day Hikes', 'Religious Sites', 'Heritage & Cities'].includes(d.category) || d.difficulty === 'Easy' || d.difficulty === 'Moderate')) score += 2
    if (m === 'hard' && (d.difficulty === 'Challenging' || d.difficulty === 'Difficult' || d.difficulty === 'Extreme')) score += 2
    if (m === 'sacred' && (d.category === 'Religious Sites' || /temple|stupa|monaster|pilgrim/.test(hay))) score += 3
    if (m === 'wildlife' && d.category === 'Wildlife & Safari') score += 4
    if (m === 'lake' && d.category === 'Lakes') score += 4
    if (m === 'view' && d.category === 'Viewpoints') score += 3
    if (m === 'hidden' && (d.gem || !BIG_REGIONS.some((r) => d.region.toLowerCase().includes(r)))) score += 2
  }

  if (intent.maxUsdPerDay && d.costPerDayMin && d.costPerDayMin <= intent.maxUsdPerDay) score += 1
  if (fitFor(d.bestSeason, month) === 'in') score += intent.wantsInSeason ? 3 : 1
  if (d.popular) score += 1
  if (d.featured) score += 0.5
  return score
}

const STOPWORDS = new Set(['the', 'and', 'for', 'with', 'near', 'from', 'under', 'days', 'day', 'nights', 'night', 'trip', 'want', 'where', 'what', 'show', 'give', 'find', 'good', 'some', 'that', 'this', 'about', 'around'])

/**
 * The Ask Nepal entry point. Pass a free-text query (or '' for "good right now").
 * Pure + synchronous over the in-memory catalogue — safe to call on each submit.
 */
export function askNepal(query: string, now: Date = new Date()): AskResult {
  const month = now.getMonth() + 1
  const raw = query.trim()
  const intent = parseIntent(raw, month)
  const words = raw.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w && !STOPWORDS.has(w))

  // Candidate pool: all destinations, hard-filtered by the structured intent.
  let pool = destinations.filter((d) => {
    if (intent.category === 'Treks' && d.category !== 'Treks') return false
    if (intent.durationBucket && d.durationBucket && d.durationBucket !== intent.durationBucket) return false
    if (intent.maxUsdPerDay && d.costPerDayMin && d.costPerDayMin > intent.maxUsdPerDay) return false
    if (intent.wantsInSeason && fitFor(d.bestSeason, month) === 'off') return false
    return true
  })

  const scored = pool
    .map((d) => ({ d, s: scoreDestination(d, words, intent, month) }))
    .filter((x) => (raw ? x.s > 0 : true))

  // Empty query → "good right now": in-season, popular, nicely sorted.
  if (!raw) {
    scored.sort((a, b) => {
      const fa = fitFor(a.d.bestSeason, month) === 'in' ? 1 : 0
      const fb = fitFor(b.d.bestSeason, month) === 'in' ? 1 : 0
      if (fb !== fa) return fb - fa
      return (b.d.popular ? 1 : 0) - (a.d.popular ? 1 : 0)
    })
  } else {
    scored.sort((a, b) => {
      if (b.s !== a.s) return b.s - a.s
      const fa = fitFor(a.d.bestSeason, month) === 'in' ? 1 : 0
      const fb = fitFor(b.d.bestSeason, month) === 'in' ? 1 : 0
      return fb - fa
    })
  }

  const top = scored.slice(0, 6).map(({ d }): AskResultItem => ({
    slug: d.slug,
    name: d.shortName ?? d.name,
    region: d.region,
    category: d.category,
    href: `/destinations/${d.slug}`,
    difficulty: d.difficulty,
    durationDays: d.durationDays,
    costPerDay: d.costPerDayMin ? { min: d.costPerDayMin, max: d.costPerDayMax } : undefined,
    seasonFit: fitFor(d.bestSeason, month),
    bestSeason: d.bestSeason,
    gem: d.gem,
  }))

  // Side counts so "browse without AI" paths stay visible.
  const alsoMatched = {
    stays: raw ? hotels.filter((h) => matches(`${h.name} ${h.location} ${h.category}`, raw.toLowerCase())).length : 0,
    experiences: raw ? activities.filter((a) => matches(`${a.name} ${a.operator} ${a.location}`, raw.toLowerCase())).length : 0,
  }

  const estBudget = buildEstBudget(top, intent)
  const monthName = now.toLocaleDateString('en-GB', { month: 'long' })

  return {
    query: raw,
    intent,
    interpreted: describeIntent(intent, raw, monthName),
    filtersApplied: filtersAsChips(intent),
    items: top,
    totalMatches: scored.length,
    alsoMatched,
    estBudget,
    followups: buildFollowups(intent, monthName),
    exploreHref: buildResultsHref(raw, intent.category ?? 'All'),
    empty: top.length === 0,
  }
}

function buildEstBudget(items: AskResultItem[], intent: AskIntent): AskResult['estBudget'] {
  const withCost = items.filter((i) => i.costPerDay)
  if (withCost.length === 0) return undefined
  const perDayMin = Math.min(...withCost.map((i) => i.costPerDay!.min))
  const perDayMax = Math.max(...withCost.map((i) => i.costPerDay!.max ?? i.costPerDay!.min))
  const days = intent.dayCount
  return {
    perDayMin,
    perDayMax,
    tripMin: days ? perDayMin * days : undefined,
    tripMax: days ? perDayMax * days : undefined,
  }
}

function describeIntent(intent: AskIntent, raw: string, monthName: string): string {
  if (!raw) return `In season across Nepal this ${monthName}`
  const parts: string[] = []
  parts.push(intent.category ?? 'Places')
  if (intent.region) parts.push(`in ${intent.region}`)
  if (intent.moods.length) parts.push(MOOD_WORD[intent.moods[0]])
  if (intent.durationBucket) parts.push(DUR_WORD[intent.durationBucket])
  if (intent.maxUsdPerDay) parts.push(`around ${intent.budgetRaw ?? `$${intent.maxUsdPerDay}`}/day`)
  if (intent.wantsInSeason) parts.push('good right now')
  return parts.join(' · ')
}

const MOOD_WORD: Record<Mood, string> = {
  calm: 'calm', hard: 'challenging', sacred: 'sacred', wildlife: 'wildlife',
  lake: 'lakes', hidden: 'off the beaten path', view: 'big views',
}
const DUR_WORD: Record<'weekend' | 'week' | 'long', string> = {
  weekend: 'a weekend', week: 'about a week', long: '10+ days',
}

function filtersAsChips(intent: AskIntent): string[] {
  const chips: string[] = []
  if (intent.category) chips.push(intent.category)
  if (intent.region) chips.push(intent.region)
  for (const m of intent.moods) chips.push(MOOD_WORD[m])
  if (intent.durationBucket) chips.push(DUR_WORD[intent.durationBucket])
  if (intent.maxUsdPerDay) chips.push(`≤ ${intent.budgetRaw ?? `$${intent.maxUsdPerDay}`}/day`)
  if (intent.wantsInSeason) chips.push('in season')
  return chips
}

function buildFollowups(intent: AskIntent, monthName: string): AskFollowup[] {
  const out: AskFollowup[] = []
  if (!intent.maxUsdPerDay) out.push({ label: 'Under $40/day', query: 'under $40 a day' })
  if (!intent.region) out.push({ label: 'Near Pokhara', query: 'near Pokhara' })
  if (!intent.durationBucket) out.push({ label: 'Just a weekend', query: 'weekend trip' })
  if (!intent.moods.includes('hidden')) out.push({ label: 'Off the beaten path', query: 'hidden places off the beaten path' })
  if (!intent.wantsInSeason) out.push({ label: `Good in ${monthName}`, query: `what's good right now` })
  return out.slice(0, 4)
}

/** "Nepal right now": destinations in their best season this month, from real
    bestSeason data. Returns the count and a few popular picks — nothing invented. */
export function goodRightNow(now: Date = new Date(), limit = 8): { count: number; month: string; items: AskResultItem[] } {
  const month = now.getMonth() + 1
  const inSeason = destinations.filter((d) => fitFor(d.bestSeason, month) === 'in')
  const picks = [...inSeason]
    .sort((a, b) => (b.popular ? 1 : 0) - (a.popular ? 1 : 0) || (b.featured ? 1 : 0) - (a.featured ? 1 : 0))
    .slice(0, limit)
    .map((d): AskResultItem => ({
      slug: d.slug,
      name: d.shortName ?? d.name,
      region: d.region,
      category: d.category,
      href: `/destinations/${d.slug}`,
      difficulty: d.difficulty,
      durationDays: d.durationDays,
      costPerDay: d.costPerDayMin ? { min: d.costPerDayMin, max: d.costPerDayMax } : undefined,
      seasonFit: 'in',
      bestSeason: d.bestSeason,
      gem: d.gem,
    }))
  return { count: inSeason.length, month: now.toLocaleDateString('en-GB', { month: 'long' }), items: picks }
}

/** Real, runnable example queries for the hero's empty state. */
export const ASK_EXAMPLES: string[] = [
  'A calm week near Pokhara under $40/day',
  "What's good to trek right now?",
  'Sacred sites in Kathmandu Valley',
  'Wildlife and jungle in the Terai',
  'Hidden lakes off the beaten path',
]
