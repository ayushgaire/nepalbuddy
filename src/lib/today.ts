// Logic for the homepage "What to do today" section.
//
// Data model keeps three timestamps distinct: the forecast's own validTime, the
// server's fetchedAt, and the client's receivedAt (set when we accept a payload).
// The forecast comes from our cached /api/today function in production; in local
// dev (where Vite serves no /api) we fall back to calling Open-Meteo directly so
// the UI is still testable. Seasonal eligibility is computed from static metadata
// against Nepal-local time — no season word is hardcoded.

import type { TodayActivity, TodayRegion } from '@/data/today'
import { regionByKey } from '@/data/today'
import { hotels } from '@/data/hotels'

// ─────────────────────────── Types ───────────────────────────
export interface TodayHour {
  time: string // local ISO, no offset, e.g. "2026-12-19T14:00" (Asia/Kathmandu)
  tempC: number | null
  code: number
  precipProb: number | null
}

export interface TodayForecast {
  region: string
  source: { label: string; url: string }
  validTime: string | null
  fetchedAt: number
  /** Set on the client when the payload is accepted. */
  receivedAt: number
  hours: TodayHour[]
  advisory: { status: string; label: string; url: string }
}

// ─────────────────────────── Nepal-local time ───────────────────────────
export interface NepalParts {
  year: number
  month: number // 1–12
  day: number
  hour: number // 0–23
  minute: number
  ymd: string // "YYYY-MM-DD"
  dayOfYear: number
}

export function nepalParts(now: Date = new Date()): NepalParts {
  const f = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kathmandu',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
  const p: Record<string, string> = {}
  for (const part of f.formatToParts(now)) if (part.type !== 'literal') p[part.type] = part.value
  const year = Number(p.year)
  const month = Number(p.month)
  const day = Number(p.day)
  let hour = Number(p.hour)
  if (hour === 24) hour = 0 // some engines emit "24" at midnight
  const minute = Number(p.minute)
  const ymd = `${p.year}-${p.month}-${p.day}`
  const dayOfYear = Math.floor((Date.UTC(year, month - 1, day) - Date.UTC(year, 0, 0)) / 86_400_000)
  return { year, month, day, hour, minute, ymd, dayOfYear }
}

function tomorrowYmd(n: NepalParts): string {
  const d = new Date(Date.UTC(n.year, n.month - 1, n.day))
  d.setUTCDate(d.getUTCDate() + 1)
  return d.toISOString().slice(0, 10)
}

// ─────────────────────────── Fetch (cached fn + dev fallback) ───────────────────────────
const OPEN_METEO = (lat: number, lng: number) =>
  `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}` +
  `&hourly=temperature_2m,weather_code,precipitation_probability` +
  `&current=temperature_2m,weather_code&forecast_days=2&timezone=Asia%2FKathmandu`

function hoursFromOpenMeteo(j: any): TodayHour[] {
  const h = j?.hourly ?? {}
  const times: string[] = h.time ?? []
  return times.map((time, i) => ({
    time,
    tempC: h.temperature_2m?.[i] ?? null,
    code: h.weather_code?.[i] ?? 0,
    precipProb: h.precipitation_probability?.[i] ?? null,
  }))
}

async function fetchDirect(region: TodayRegion, signal?: AbortSignal): Promise<TodayForecast> {
  const [lat, lng] = region.center
  const res = await fetch(OPEN_METEO(lat, lng), { signal })
  if (!res.ok) throw new Error('open-meteo')
  const j = await res.json()
  return {
    region: region.key,
    source: { label: 'Open-Meteo', url: 'https://open-meteo.com/' },
    validTime: j.current?.time ?? j.hourly?.time?.[0] ?? null,
    fetchedAt: Date.now(),
    receivedAt: Date.now(),
    hours: hoursFromOpenMeteo(j),
    advisory: {
      status: 'unverified',
      label: 'Dept. of Hydrology & Meteorology',
      url: 'https://www.dhm.gov.np/',
    },
  }
}

/** Fetch today's forecast for a region from the shared, CDN-cached /api/today.
 *  In dev (where no serverless function is served) we fall back to calling
 *  Open-Meteo directly so the UI is testable; in production we do NOT, so an
 *  /api/today failure surfaces to the caller (kept as stale, or "unavailable")
 *  instead of every client hitting the upstream provider and bypassing the
 *  shared cache. */
export async function fetchToday(regionKey: string, signal?: AbortSignal): Promise<TodayForecast> {
  const region = regionByKey(regionKey)
  try {
    const res = await fetch(`/api/today?region=${encodeURIComponent(regionKey)}`, { signal })
    const ct = res.headers.get('content-type') ?? ''
    if (res.ok && ct.includes('application/json')) {
      const j = await res.json()
      if (j && Array.isArray(j.hours)) return { ...j, receivedAt: Date.now() } as TodayForecast
    }
    throw new Error('api')
  } catch (err) {
    if ((err as Error)?.name === 'AbortError') throw err
    if (import.meta.env.DEV) return fetchDirect(region, signal) // dev only: no /api route locally
    throw err
  }
}

// ─────────────────────────── Forecast slots ───────────────────────────
export interface ForecastSlot {
  time: string
  hour: number
  tempC: number | null
  code: number
  precipProb: number | null
  label: string // "2 PM"
}
export interface ForecastView {
  slots: ForecastSlot[]
  nextDay: boolean
  available: boolean
}

const DAY_START = 7
const DAY_END = 18

function hourLabel(h: number): string {
  const ampm = h < 12 ? 'AM' : 'PM'
  const twelve = h % 12 === 0 ? 12 : h % 12
  return `${twelve} ${ampm}`
}

function spread<T>(arr: T[], n: number): T[] {
  if (arr.length <= n) return arr
  const out: T[] = []
  const step = (arr.length - 1) / (n - 1)
  for (let i = 0; i < n; i++) out.push(arr[Math.round(i * step)])
  return out
}

/** Up to three useful upcoming daytime slots; rolls to tomorrow's outlook if the
 *  rest of today is no longer useful for activities. */
export function forecastView(f: TodayForecast | null, n: NepalParts): ForecastView {
  if (!f || !f.hours?.length) return { slots: [], nextDay: false, available: false }
  const parsed = f.hours.map((h) => {
    const [ymd, t] = h.time.split('T')
    return { ...h, ymd, hr: Number(t?.slice(0, 2) ?? '0') }
  })
  const fromHour = Math.max(n.hour, DAY_START)
  let pick = parsed.filter((h) => h.ymd === n.ymd && h.hr >= fromHour && h.hr <= DAY_END)
  let nextDay = false
  if (pick.length < 2) {
    const tmr = tomorrowYmd(n)
    pick = parsed.filter((h) => h.ymd === tmr && h.hr >= DAY_START && h.hr <= DAY_END)
    nextDay = true
  }
  const slots = spread(pick, 3).map((h) => ({
    time: h.time,
    hour: h.hr,
    tempC: h.tempC,
    code: h.code,
    precipProb: h.precipProb,
    label: hourLabel(h.hr),
  }))
  return { slots, nextDay, available: slots.length > 0 }
}

/** WMO codes 51+ are drizzle/rain/snow/showers/thunder; 0–48 are clear/cloud/fog. */
function isWetCode(code: number): boolean {
  return code >= 51
}

/** Coarse wet/dry read so a small temperature change never reshuffles the picks. */
export function isWet(view: ForecastView): boolean {
  return view.slots.some((s) => (s.precipProb != null && s.precipProb >= 55) || isWetCode(s.code))
}

// ─────────────────────────── Eligibility & ranking ───────────────────────────
export function isEligible(a: TodayActivity, month: number): boolean {
  return a.months.includes(month)
}

function hashSlug(s: string): number {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h + s.charCodeAt(i)) % 997
  return h
}

function scoreOf(a: TodayActivity, wet: boolean): number {
  let s = 10 // eligible base
  if (wet) s += a.kind === 'indoor' ? 5 : -3
  else s += a.kind === 'outdoor' ? 2 : 0
  return s
}

/** Two picks for the region, ranked by seasonal fit + conditions, preferring two
 *  different experiences. Deterministic per Nepal-local day (stable while reading,
 *  predictable rotation among equally-suitable options on a new day). */
export function pickActivities(
  region: TodayRegion,
  n: NepalParts,
  wet: boolean,
): TodayActivity[] {
  const eligible = region.activities.filter((a) => isEligible(a, n.month))
  if (eligible.length === 0) return []
  const ranked = [...eligible].sort((a, b) => {
    const d = scoreOf(b, wet) - scoreOf(a, wet)
    if (d !== 0) return d
    // Equal score → rotate order by the Nepal-local day of year.
    return ((hashSlug(a.slug) + n.dayOfYear) % 1000) - ((hashSlug(b.slug) + n.dayOfYear) % 1000)
  })
  const first = ranked[0]
  const second =
    ranked.find((a) => a.slug !== first.slug && a.kind !== first.kind) ??
    ranked.find((a) => a.slug !== first.slug)
  return second ? [first, second] : [first]
}

// ─────────────────────────── Nearby stays ───────────────────────────
/** True when the catalogue actually has stays in this region (never inferred from
 *  a map pin, and never a claim about live availability). */
export function regionHasStays(region: TodayRegion): boolean {
  return hotels.some((h) => region.stayMatch.some((m) => h.location.toLowerCase().includes(m.toLowerCase())))
}
