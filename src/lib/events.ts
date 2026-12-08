import type { EventInterest, NepalEvent } from '@/data/events'
import { events } from '@/data/events'

/** Parse an ISO `YYYY-MM-DD` as a LOCAL date (no timezone drift). */
function parseDay(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, (m ?? 1) - 1, d ?? 1)
}

/** Local midnight today — the cut-off for "has this passed?". */
export function startOfToday(now: Date = new Date()): Date {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate())
}

export function eventStart(ev: NepalEvent): Date {
  return parseDay(ev.start)
}

/** The last day an event is "on" (its end, or its start if single-day). */
export function eventEnd(ev: NepalEvent): Date {
  return parseDay(ev.end ?? ev.start)
}

/** Whole days from today until the event starts (negative once under way). */
export function daysUntil(ev: NepalEvent, now: Date = new Date()): number {
  const ms = eventStart(ev).getTime() - startOfToday(now).getTime()
  return Math.round(ms / 86_400_000)
}

/** Still ahead of us, or happening now (end date not yet past). */
export function isUpcoming(ev: NepalEvent, now: Date = new Date()): boolean {
  return eventEnd(ev).getTime() >= startOfToday(now).getTime()
}

/** Within the next `within` days (and not already past). */
export function isSoon(ev: NepalEvent, now: Date = new Date(), within = 45): boolean {
  const d = daysUntil(ev, now)
  return isUpcoming(ev, now) && d <= within
}

/** Upcoming events, soonest first. Past festivals drop off automatically. */
export function upcomingEvents(now: Date = new Date()): NepalEvent[] {
  return events
    .filter((e) => isUpcoming(e, now))
    .sort((a, b) => eventStart(a).getTime() - eventStart(b).getTime())
}

export function byInterest(list: NepalEvent[], interest: EventInterest | 'all'): NepalEvent[] {
  if (interest === 'all') return list
  return list.filter((e) => e.interests.includes(interest))
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function monthShort(ev: NepalEvent): string {
  return MONTHS[eventStart(ev).getMonth()]
}

export function dayNum(ev: NepalEvent): number {
  return eventStart(ev).getDate()
}

/** Human date, e.g. "30 Dec 2026", "29–31 Oct 2027", "30 Sep – 2 Oct 2027". */
export function formatRange(ev: NepalEvent): string {
  const s = eventStart(ev)
  if (!ev.end) return fmtFull(s)
  const e = parseDay(ev.end)
  if (s.getFullYear() === e.getFullYear() && s.getMonth() === e.getMonth()) {
    return `${s.getDate()}–${e.getDate()} ${MONTHS[e.getMonth()]} ${e.getFullYear()}`
  }
  if (s.getFullYear() === e.getFullYear()) {
    return `${s.getDate()} ${MONTHS[s.getMonth()]} – ${e.getDate()} ${MONTHS[e.getMonth()]} ${e.getFullYear()}`
  }
  return `${fmtFull(s)} – ${fmtFull(e)}`
}

function fmtFull(d: Date): string {
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`
}

/** "in 3 days" / "in 3 weeks" / "this week" — a soft countdown, never a false precision. */
export function countdownLabel(ev: NepalEvent, now: Date = new Date()): string {
  const d = daysUntil(ev, now)
  if (d <= 0) return 'On now'
  if (d === 1) return 'Tomorrow'
  if (d < 7) return `In ${d} days`
  if (d < 14) return 'Next week'
  if (d < 45) return `In ${Math.round(d / 7)} weeks`
  if (d < 320) return `In ${Math.round(d / 30)} months`
  return `In ${Math.round(d / 30)} months`
}

/** Accent colour per category — orange identity first, Nepal blue and a violet for the rest. */
export const CATEGORY_COLOR: Record<NepalEvent['category'], string> = {
  Festival: '#C85A2E',
  Spiritual: '#003893',
  Cultural: '#7C3AED',
}

export const INTEREST_LABEL: Record<EventInterest, string> = {
  culture: 'Culture',
  spiritual: 'Spiritual',
  family: 'Family',
  food: 'Food',
  music: 'Music & dance',
}
