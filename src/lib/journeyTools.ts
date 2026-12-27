import type { Destination } from '@/data/types'
import { icsFold, icsText, icsUtc } from '@/lib/eventCalendar'
import type { Journey } from '@/lib/journeys'

/** Emergency numbers shown on every journey. Source: UK FCDO travel advice,
 *  Nepal, "Getting help" (gov.uk/foreign-travel-advice/nepal/getting-help),
 *  checked 23 December 2026. Tourist Police staff speak English. */
export const EMERGENCY_SOURCE = 'https://www.gov.uk/foreign-travel-advice/nepal/getting-help'
/* One list of emergency numbers for the whole site. Journey pages show the
   first three; Permits & safety shows them all. */
export const EMERGENCY_ALL = [
  { label: 'Tourist Police', number: '1144' },
  { label: 'Police', number: '100' },
  { label: 'Ambulance', number: '102' },
  { label: 'Fire', number: '101' },
  { label: 'Himalayan Rescue Association', number: '+977 1 4440292' },
  { label: 'Nepal Tourism Board', number: '+977 1 4256909' },
]
export const EMERGENCY = EMERGENCY_ALL.slice(0, 3)

const DAY_MS = 86_400_000
const compact = (iso: string) => iso.replace(/-/g, '')

/** YYYY-MM-DD for day i of a trip that starts on `start` (a YYYY-MM-DD string). */
export function dayDate(start: string, i: number): string {
  return new Date(Date.parse(`${start}T00:00:00Z`) + i * DAY_MS).toISOString().slice(0, 10)
}

const pretty = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' })
export const prettyDay = (iso: string) => pretty.format(new Date(`${iso}T00:00:00Z`))

/** One all-day calendar event per day, with where you sleep and how you travel. */
export function journeyIcs(j: Journey, start: string, pageUrl: string): string {
  const stamp = icsUtc(new Date())
  const events = j.trip.days.flatMap((day, i) => {
    const date = dayDate(start, i)
    const stops = j.stops.filter((s) => s.day === i).map((s) => s.dest.name)
    const desc = [
      day.transfer,
      day.base ? `Sleep: ${day.base}` : '',
      stops.length ? `Stops: ${stops.join(', ')}` : '',
      `Full route: ${pageUrl}`,
    ].filter(Boolean).join('\n')
    return [
      'BEGIN:VEVENT',
      `UID:${j.trip.id}-${start}-d${i + 1}@nepalbuddy.com`,
      'DTSTAMP:' + stamp,
      'DTSTART;VALUE=DATE:' + compact(date),
      'DTEND;VALUE=DATE:' + compact(dayDate(start, i + 1)),
      'SUMMARY:' + icsText(`Day ${i + 1}: ${day.title} · ${j.trip.title}`),
      'LOCATION:' + icsText(`${day.base ?? stops[0] ?? j.trip.region}, Nepal`),
      'DESCRIPTION:' + icsText(desc),
      'URL:' + pageUrl,
      'END:VEVENT',
    ]
  })
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//NepalBuddy//Journeys//EN',
    ...events,
    'END:VCALENDAR',
    '',
  ].map(icsFold).join('\r\n')
}

/** A plain message for family at home: where you are each day and who to call. */
export function familyText(j: Journey, start: string | null, pageUrl: string): string {
  const lines = j.trip.days.map((day, i) => {
    const when = start ? prettyDay(dayDate(start, i)) : `Day ${i + 1}`
    return `${when}: ${day.title}${day.base ? ` (sleeping in ${day.base})` : ''}`
  })
  return [
    `My Nepal plan: ${j.trip.title}`,
    '',
    ...lines,
    '',
    `Route and map: ${pageUrl}`,
    `Emergency in Nepal: ${EMERGENCY.map((e) => `${e.label} ${e.number}`).join(', ')}`,
  ].join('\n')
}

/** Every permit named by the stops on the route, once each. */
export function routePermits(j: Journey) {
  const seen = new Map<string, NonNullable<Destination['permits']>[number] & { where: string[] }>()
  for (const s of j.stops) {
    for (const p of s.dest.permits ?? []) {
      const hit = seen.get(p.name)
      if (hit) {
        if (!hit.where.includes(s.dest.name)) hit.where.push(s.dest.name)
      } else seen.set(p.name, { ...p, where: [s.dest.name] })
    }
  }
  return [...seen.values()]
}
