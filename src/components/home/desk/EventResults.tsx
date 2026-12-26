import { Link } from 'react-router-dom'
import { CURATED_EVENTS, FESTIVALS, EVENTS_CHECKED_ISO, eventAnchor, eventLocation, eventSource, type Happening } from '@/data/events'
import { deskPlace, formatDay, type DeskValues } from '@/lib/travelDesk'
import { formatVerified } from '@/lib/trust'
import { ResultPanel, resultCard, textLink } from './fields'

const SHOWN = 4

export default function EventResults({ values }: { values: DeskValues['explore'] }) {
  const place = deskPlace(values.place)
  const all: Happening[] = [...FESTIVALS, ...CURATED_EVENTS]
  const matches = all
    .filter((e) => e.date >= values.date && (!place || place.match.test(`${eventLocation(e)} ${e.where}`)))
    .sort((a, b) => a.date.localeCompare(b.date))
  const where = place ? ` in ${place.label}` : ''

  return (
    <ResultPanel
      title={
        matches.length
          ? `${matches.length} listed ${matches.length === 1 ? 'event' : 'events'}${where} from ${formatDay(values.date)}`
          : `No listed events${where} from ${formatDay(values.date)}`
      }
      note={`Our list is selective, checked ${formatVerified(EVENTS_CHECKED_ISO)}. Confirm dates and venues with the source before you travel.`}
    >
      {matches.length > 0 && (
        <ul className="grid gap-3 sm:grid-cols-2">
          {matches.slice(0, SHOWN).map((e) => (
            <li key={eventAnchor(e)} className={resultCard}>
              <p className="text-[13px] font-bold text-hub-accent">
                {formatDay(e.date)}
                {'tentative' in e && e.tentative ? ' (date to be confirmed)' : ''}
              </p>
              <p className="mt-0.5 font-display text-lg text-hub-ink">{e.name}</p>
              <p className="text-sm text-hub-muted">{eventLocation(e)}</p>
              <p className="mt-2 flex flex-wrap gap-x-4 text-sm">
                <Link to={`/events#${eventAnchor(e)}`} className={textLink}>
                  Details
                </Link>
                <a href={eventSource(e).url} target="_blank" rel="noopener noreferrer" className={textLink}>
                  Source: {eventSource(e).label}
                </a>
              </p>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-3 text-sm">
        <Link to="/events" className={textLink}>
          {matches.length > SHOWN ? `All ${matches.length} on the events calendar` : 'Open the events calendar'}
        </Link>
      </p>
    </ResultPanel>
  )
}
