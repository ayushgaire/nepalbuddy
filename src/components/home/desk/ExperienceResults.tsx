import { useState } from 'react'
import { Link } from 'react-router-dom'
import { activities } from '@/data/activities'
import BookingActions from '@/components/listings/BookingActions'
import { CATALOG_VERIFIED_ISO, formatVerified } from '@/lib/trust'
import { EXPERIENCE_KINDS, deskPlace, formatDay, type DeskValues } from '@/lib/travelDesk'
import { ResultPanel, resultCard, textLink, unconfirmed } from './fields'

const SHOWN = 3

export default function ExperienceResults({ values }: { values: DeskValues['experiences'] }) {
  const [all, setAll] = useState(false)
  const place = deskPlace(values.place)
  const matches = activities.filter(
    (a) => (!values.kind || a.tags?.includes(values.kind)) && (!place || place.match.test(a.location)),
  )
  const kind = values.kind ? EXPERIENCE_KINDS.find((k) => k.id === values.kind)?.label : undefined
  const where = place ? ` in ${place.label}` : ''
  const when = values.date
    ? `Your date, ${formatDay(values.date)}, is not checked against any calendar: ask the operator. `
    : ''
  const directory = new URLSearchParams({ ...(values.kind && { kind: values.kind }), ...(place && { q: place.q }) }).toString()

  return (
    <ResultPanel
      title={
        matches.length
          ? `${matches.length} ${matches.length === 1 ? 'experience' : 'experiences'}${kind ? ` (${kind.toLowerCase()})` : ''}${where}`
          : `Nothing listed for that${where} yet`
      }
      note={
        matches.length
          ? `${when}Prices and places are not shown here. Listings checked ${formatVerified(CATALOG_VERIFIED_ISO)}.`
          : 'Try all experiences, or another destination.'
      }
    >
      <ul className="grid gap-3 lg:grid-cols-3">
        {(all ? matches : matches.slice(0, SHOWN)).map((a) => (
          <li key={a.slug} className={`${resultCard} flex flex-col`}>
            <Link to={`/activities#${a.slug}`} className="font-display text-base leading-snug text-hub-ink hover:underline">
              {a.name}
            </Link>
            <p className="text-[13px] text-hub-muted">
              {a.operator}, {a.location}
            </p>
            <span className={`mt-2 self-start ${unconfirmed}`}>Availability unconfirmed</span>
            <div className="mt-auto pt-3">
              <BookingActions info={a} name={a.name} kind="activity" slug={a.slug} label="Request availability" />
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
        {place?.guide && (
          <Link to={`/destinations/${place.guide}`} className={`inline-flex min-h-11 items-center ${textLink}`}>
            Open the {place.label} guide
          </Link>
        )}
        {matches.length > SHOWN && (
          <button type="button" onClick={() => setAll((v) => !v)} aria-expanded={all} className={`min-h-11 ${textLink}`}>
            {all ? 'Show fewer' : `Show all ${matches.length}`}
          </button>
        )}
        <Link to={directory ? `/activities?${directory}` : '/activities'} className={`inline-flex min-h-11 items-center ${textLink}`}>
          Open the experiences directory
        </Link>
      </p>
    </ResultPanel>
  )
}
