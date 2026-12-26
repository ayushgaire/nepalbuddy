// Pure logic behind the home page's Travel Desk: the form values, their
// validation and their round trip through the URL. No data imports, so it is
// cheap to keep in the initial bundle.

export const DESK_TABS = ['explore', 'flights', 'stays', 'experiences'] as const
export type DeskTab = (typeof DESK_TABS)[number]

export interface DeskPlace {
  id: string
  label: string
  /** Search term handed to the directory pages (?q=). */
  q: string
  /** Matches a listing's free-text location. */
  match: RegExp
  /** Slug of the destination page that guides this place, if there is one. */
  guide?: string
}

export const DESK_PLACES: DeskPlace[] = [
  { id: 'kathmandu', label: 'Kathmandu Valley', q: 'Kathmandu', match: /kathmandu|lalitpur|bhaktapur|patan|nagarkot|dhulikhel|thamel|panauti|boudha/i },
  { id: 'pokhara', label: 'Pokhara', q: 'Pokhara', match: /pokhara|sarangkot|kaski/i, guide: 'pokhara' },
  { id: 'chitwan', label: 'Chitwan', q: 'Chitwan', match: /chitwan|sauraha/i, guide: 'chitwan-national-park' },
  { id: 'lumbini', label: 'Lumbini', q: 'Lumbini', match: /lumbini/i, guide: 'lumbini' },
  { id: 'everest', label: 'Everest / Khumbu', q: 'Everest', match: /everest|khumbu|lukla|namche/i },
  { id: 'annapurna', label: 'Annapurna', q: 'Annapurna', match: /annapurna/i },
  { id: 'mustang', label: 'Mustang', q: 'Mustang', match: /mustang|jomsom/i },
  { id: 'langtang', label: 'Langtang', q: 'Langtang', match: /langtang|rasuwa/i },
  { id: 'bardia', label: 'Bardiya', q: 'Bardiya', match: /bardiy?a/i },
  { id: 'ilam', label: 'Ilam', q: 'Ilam', match: /ilam/i, guide: 'ilam' },
  { id: 'janakpur', label: 'Janakpur', q: 'Janakpur', match: /janakpur/i },
  { id: 'rara', label: 'Rara', q: 'Rara', match: /rara|mugu/i, guide: 'rara-lake' },
]

export const deskPlace = (id: string): DeskPlace | undefined => DESK_PLACES.find((p) => p.id === id)

export const INTERESTS = [
  { id: '', label: 'All' },
  { id: 'nature', label: 'Nature' },
  { id: 'culture', label: 'Culture & heritage' },
  { id: 'treks', label: 'Treks' },
  { id: 'wildlife', label: 'Wildlife' },
  { id: 'lakes', label: 'Lakes' },
  { id: 'adventure', label: 'Adventure' },
  { id: 'events', label: 'Festivals & events' },
  { id: 'food', label: 'Food' },
] as const

/** Mirrors the kinds on the Experiences page. */
export const EXPERIENCE_KINDS = [
  { id: '', label: 'All experiences' },
  { id: 'adventure', label: 'Adventure' },
  { id: 'water', label: 'On the water' },
  { id: 'air', label: 'In the air' },
  { id: 'wildlife', label: 'Wildlife' },
  { id: 'culture', label: 'Culture' },
  { id: 'food', label: 'Food' },
  { id: 'wellness', label: 'Wellness' },
  { id: 'family', label: 'Family' },
] as const

/** Places with an airport or airstrip in our route notes (data/routes HUBS ids). */
export const AIRPORTS = [
  { id: 'kathmandu', label: 'Kathmandu' },
  { id: 'pokhara', label: 'Pokhara' },
  { id: 'lukla', label: 'Lukla (Everest)' },
  { id: 'jomsom', label: 'Jomsom (Mustang)' },
  { id: 'chitwan', label: 'Bharatpur (Chitwan)' },
  { id: 'lumbini', label: 'Bhairahawa (Lumbini)' },
  { id: 'janakpur', label: 'Janakpur' },
  { id: 'ilam', label: 'Bhadrapur (Ilam)' },
  { id: 'koshi', label: 'Biratnagar (Koshi)' },
  { id: 'tumlingtar', label: 'Tumlingtar (Makalu)' },
  { id: 'bardia', label: 'Nepalgunj (Bardiya)' },
  { id: 'rara', label: 'Talcha (Rara)' },
  { id: 'juphal', label: 'Juphal (Dolpo)' },
  { id: 'shuklaphanta', label: 'Dhangadhi (Shuklaphanta)' },
] as const
export type AirportId = (typeof AIRPORTS)[number]['id']

export const airportLabel = (id: string): string => AIRPORTS.find((a) => a.id === id)?.label ?? id

export const MAX_PASSENGERS = 9
export const MAX_GUESTS = 20

export interface DeskValues {
  explore: { place: string; interest: string; date: string }
  flights: { from: string; to: string; depart: string; ret: string; passengers: string }
  stays: { place: string; checkIn: string; checkOut: string; guests: string }
  experiences: { kind: string; place: string; date: string }
}

export type DeskErrors<T extends DeskTab> = Partial<Record<keyof DeskValues[T], string>>

/** Today as YYYY-MM-DD in Nepal, where the dates apply. */
export function nepalToday(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kathmandu' }).format(now)
}

export function defaultValues(today: string): DeskValues {
  return {
    explore: { place: '', interest: '', date: today },
    flights: { from: 'kathmandu', to: 'pokhara', depart: '', ret: '', passengers: '1' },
    stays: { place: 'pokhara', checkIn: '', checkOut: '', guests: '2' },
    experiences: { kind: '', place: '', date: '' },
  }
}

/** A real calendar day. Month 13 parses to an invalid date, which would throw
    on toISOString(), and 30 February rolls over into March. */
function isDate(v: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return false
  const day = new Date(`${v}T00:00:00Z`)
  return !Number.isNaN(day.getTime()) && day.toISOString().startsWith(v)
}

/** A date that may be left empty, but if given must be real and not past. */
function dateProblem(value: string, today: string): string | undefined {
  if (!value) return undefined
  if (!isDate(value)) return 'Enter a full date.'
  if (value < today) return 'Pick today or a later date.'
  return undefined
}

function countProblem(value: string, max: number, noun: string): string | undefined {
  const n = Number(value)
  return Number.isInteger(n) && n >= 1 && n <= max ? undefined : `Enter 1 to ${max} ${noun}.`
}

/** Drop the keys that carry no message, so `{}` means "valid". */
function clean<T extends object>(errors: T): T {
  return Object.fromEntries(Object.entries(errors).filter(([, v]) => v)) as T
}

export function validateExplore(v: DeskValues['explore'], today: string): DeskErrors<'explore'> {
  return clean({ date: dateProblem(v.date, today) })
}

export function validateFlights(v: DeskValues['flights'], today: string): DeskErrors<'flights'> {
  const depart = v.depart ? dateProblem(v.depart, today) : 'Pick a departure date.'
  const back = dateProblem(v.ret, today)
  return clean({
    to: v.from === v.to ? 'Choose two different airports.' : undefined,
    depart,
    ret: back ?? (v.ret && !depart && v.ret < v.depart ? 'Return can’t be before departure.' : undefined),
    passengers: countProblem(v.passengers, MAX_PASSENGERS, 'passengers'),
  })
}

export function validateStays(v: DeskValues['stays'], today: string): DeskErrors<'stays'> {
  const checkIn = v.checkIn ? dateProblem(v.checkIn, today) : 'Pick a check-in date.'
  const out = v.checkOut ? dateProblem(v.checkOut, today) : 'Pick a check-out date.'
  return clean({
    checkIn,
    checkOut: out ?? (!checkIn && v.checkOut <= v.checkIn ? 'Check-out must be after check-in.' : undefined),
    guests: countProblem(v.guests, MAX_GUESTS, 'guests'),
  })
}

export function validateExperiences(v: DeskValues['experiences'], today: string): DeskErrors<'experiences'> {
  return clean({ date: dateProblem(v.date, today) })
}

export function nightsBetween(checkIn: string, checkOut: string): number {
  return Math.round((Date.parse(checkOut) - Date.parse(checkIn)) / 86_400_000)
}

/** "Wed, 30 Dec 2026". */
export function formatDay(iso: string): string {
  return new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(`${iso}T00:00:00Z`),
  )
}

/* ── URL round trip ─────────────────────────────────────────────────
   ?desk=stays&place=pokhara&in=2026-12-30&out=2027-01-02&guests=2&go=1
   `go` marks a submitted search, so a shared link shows its results. */

const URL_KEYS: { [T in DeskTab]: Record<keyof DeskValues[T], string> } = {
  explore: { place: 'place', interest: 'interest', date: 'date' },
  flights: { from: 'from', to: 'to', depart: 'depart', ret: 'return', passengers: 'pax' },
  stays: { place: 'place', checkIn: 'in', checkOut: 'out', guests: 'guests' },
  experiences: { kind: 'kind', place: 'place', date: 'date' },
}
const DESK_PARAMS = ['desk', 'go', ...new Set(Object.values(URL_KEYS).flatMap((k) => Object.values<string>(k)))]

/* A select can only hold one of its options, whatever the address bar says. */
const ALLOWED: Partial<Record<string, readonly string[]>> = {
  'explore.place': ['', ...DESK_PLACES.map((p) => p.id)],
  'explore.interest': INTERESTS.map((i) => i.id),
  'flights.from': AIRPORTS.map((a) => a.id),
  'flights.to': AIRPORTS.map((a) => a.id),
  'stays.place': ['', ...DESK_PLACES.map((p) => p.id)],
  'experiences.kind': EXPERIENCE_KINDS.map((k) => k.id),
  'experiences.place': ['', ...DESK_PLACES.map((p) => p.id)],
}

export const asDeskTab = (v: string | null): DeskTab => DESK_TABS.find((t) => t === v) ?? 'explore'

export function readDesk(params: URLSearchParams, today: string) {
  const tab = asDeskTab(params.get('desk'))
  const defaults = defaultValues(today)
  const entries = Object.entries(URL_KEYS[tab] as Record<string, string>).map(([field, key]) => {
    const fallback = (defaults[tab] as Record<string, string>)[field]
    const raw = params.get(key)
    const allowed = ALLOWED[`${tab}.${field}`]
    return [field, raw == null || (allowed && !allowed.includes(raw)) ? fallback : raw.slice(0, 40)]
  })
  const values = { ...defaults, [tab]: Object.fromEntries(entries) } as DeskValues
  return { tab, values, submitted: params.get('go') === '1' }
}

/** A copy of the current params carrying this tab's state; others are kept. */
export function writeDesk<T extends DeskTab>(
  current: URLSearchParams,
  tab: T,
  values: DeskValues[T],
  submitted: boolean,
): URLSearchParams {
  const next = new URLSearchParams(current)
  DESK_PARAMS.forEach((k) => next.delete(k))
  next.set('desk', tab)
  if (!submitted) return next
  // The defaults don't depend on the date apart from Explore's, set on submit.
  const defaults = defaultValues('')[tab] as Record<string, string>
  for (const [field, key] of Object.entries(URL_KEYS[tab] as Record<string, string>)) {
    const value = (values as Record<string, string>)[field]
    // An empty choice is written when the default isn't empty, or reading it
    // back would swap "Anywhere in Nepal" for the default town.
    if (value || defaults[field]) next.set(key, value)
  }
  next.set('go', '1')
  return next
}
