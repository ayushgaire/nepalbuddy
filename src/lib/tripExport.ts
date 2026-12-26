// The calendar file, built in the browser from the trip already on screen.
// Nothing is sent anywhere.

import { resolveItem } from '@/lib/catalog'
import { dateFrom, listedDays, stopsOn, dayCountOf, type Stop } from '@/lib/tripDays'

const SITE = 'https://nepalbuddy.com'

/** Escape user text for an iCalendar value (RFC 5545 §3.3.11). */
const escapeText = (value: string) =>
  value
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r\n|\r|\n/g, '\\n')

/** Lines over 75 bytes continue on the next one after a space (RFC 5545 §3.1). */
function fold(line: string): string {
  const bytes = new TextEncoder()
  const parts: string[] = []
  let part = ''
  let size = 0
  for (const char of line) {
    const n = bytes.encode(char).length
    if (size + n > (parts.length ? 74 : 75)) {
      parts.push(part)
      part = ''
      size = 0
    }
    part += char
    size += n
  }
  return [...parts, part].join('\r\n ')
}

const ymd = (d: Date) =>
  `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`

/** One all-day event per stop that has a day. Needs a start date. */
export function tripCalendar(
  trip: { title: string; start_date: string | null },
  stops: readonly Stop[],
  now = new Date(),
): string | null {
  if (!dateFrom(trip.start_date)) return null
  const stamp = now.toISOString().replace(/[-:]|\.\d{3}/g, '')
  const events = Array.from({ length: dayCountOf(stops) }, (_, day) =>
    stopsOn(stops, day).flatMap((stop) => {
      const item = resolveItem(stop.kind, stop.slug)
      if (!item) return []
      const days = listedDays(stop)
      const about = [
        `Day ${day + 1} of ${trip.title}.`,
        days > 1 ? `NepalBuddy lists at least ${days} days for this route.` : '',
        'A plan, not a booking.',
      ].filter(Boolean).join(' ')
      return [
        'BEGIN:VEVENT',
        `UID:${stop.id}@nepalbuddy.com`,
        `DTSTAMP:${stamp}`,
        `DTSTART;VALUE=DATE:${ymd(dateFrom(trip.start_date, day)!)}`,
        `DTEND;VALUE=DATE:${ymd(dateFrom(trip.start_date, day + 1)!)}`,
        `SUMMARY:${escapeText(item.name)}`,
        `LOCATION:${escapeText(item.sub)}`,
        `DESCRIPTION:${escapeText(about)}`,
        ...(item.href ? [`URL:${SITE}${item.href}`] : []),
        'END:VEVENT',
      ]
    }),
  ).flat()
  if (!events.length) return null
  return (
    ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//NepalBuddy//Trip//EN', ...events, 'END:VCALENDAR']
      .map(fold)
      .join('\r\n') + '\r\n'
  )
}

export function fileName(title: string, ext: string): string {
  const base = title.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, 60)
  return `${base || 'nepal-trip'}.${ext}`
}

export function downloadText(name: string, text: string, type: string): void {
  const url = URL.createObjectURL(new Blob([text], { type }))
  const link = document.createElement('a')
  link.href = url
  link.download = name
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 0)
}
