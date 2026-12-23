import { eventLocation, eventSource, type Happening } from '@/data/events'

export function icsText(value: string) {
  return value.replace(/[\\;,]/g, '\\$&').replace(/\r\n?|\n/g, '\\n')
}

// iCalendar folds at 75 UTF-8 bytes, including the continuation space.
export function icsFold(line: string) {
  const encoder = new TextEncoder()
  let result = ''
  let bytes = 0
  for (const char of line) {
    const size = encoder.encode(char).length
    if (bytes + size > 75) {
      result += '\r\n '
      bytes = 1
    }
    result += char
    bytes += size
  }
  return result
}

export function icsUtc(date: Date) {
  return date.toISOString().replace(/[-:]|\.\d{3}/g, '')
}

export function downloadEvent(event: Happening): void {
  const concert = 'startTime' in event
  const tentative = !concert && event.tentative
  const source = eventSource(event).url
  const location = eventLocation(event)
  const title = `${event.name} — ${event.subtitle}${tentative ? ' (approx. date)' : ''}`
  const id = `${event.date}-${event.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
  // Convert Nepal concert times to UTC. Festivals stay on the same date worldwide.
  const start = concert
    ? 'DTSTART:' + icsUtc(new Date(`${event.date}T${event.startTime}:00+05:45`))
    : 'DTSTART;VALUE=DATE:' + event.date.replace(/-/g, '')
  const calendar = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//NepalBuddy//Festivals and events//EN',
    'BEGIN:VEVENT',
    `UID:${id}@nepalbuddy.com`,
    'DTSTAMP:' + icsUtc(new Date()),
    start,
    'SUMMARY:' + icsText(title),
    'LOCATION:' + icsText(`${location}, Nepal`),
    'DESCRIPTION:' + icsText(`${event.blurb}\n\nConfirm details at ${source}`),
    'URL:' + source,
    ...(tentative ? ['STATUS:TENTATIVE'] : []),
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].map(icsFold).join('\r\n')

  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([calendar], { type: 'text/calendar;charset=utf-8' }))
  link.download = `${id}.ics`
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}

/** Hand a finished calendar file to the browser as a download. */
export function downloadIcs(calendar: string, filename: string): void {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([calendar], { type: 'text/calendar;charset=utf-8' }))
  link.download = filename
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
