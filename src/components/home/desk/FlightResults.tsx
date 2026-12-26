import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, ExternalLink, Plus } from 'lucide-react'
import { HUB_ROUTES, findRoute, hubName, planRoute, type HubId, type HubRoute } from '@/data/routes'
import { AIRLINES, TRANSPORT_CHECKED, TRANSPORT_SOURCE } from '@/data/transport'
import { addFlightRoute, sameRoute, useFlightRoutes } from '@/lib/flightRoutes'
import { airportLabel, formatDay, type DeskValues } from '@/lib/travelDesk'
import { ResultPanel, resultCard, textLink, unconfirmed } from './fields'

const flightIn = (route?: HubRoute) => route?.options.find((o) => o.mode === 'flight')

export default function FlightResults({ values }: { values: DeskValues['flights'] }) {
  const from = values.from as HubId
  const to = values.to as HubId
  const direct = flightIn(findRoute(from, to))
  const legs = planRoute(from, to)
  const saved = useFlightRoutes()
  const [failed, setFailed] = useState(false)
  const route = { from: values.from, to: values.to, depart: values.depart, ret: values.ret, passengers: Number(values.passengers) }
  const added = saved.some((r) => sameRoute(r, route))
  const names = `${airportLabel(values.from)} to ${airportLabel(values.to)}`
  const dates = values.ret ? `${formatDay(values.depart)}, back ${formatDay(values.ret)}` : formatDay(values.depart)
  const people = `${values.passengers} ${values.passengers === '1' ? 'passenger' : 'passengers'}`
  const knownHub = HUB_ROUTES.some((r) => r.a === from || r.b === from)

  return (
    <ResultPanel
      title={direct ? `${names}: a domestic flight route` : `${names}: no direct flight in our route notes`}
      note={`${dates}, ${people}. We don’t have live schedules, fares or seats, so check all three with the airline.`}
    >
      <div className="grid gap-3 lg:grid-cols-2">
        <div className={resultCard}>
          <span className={unconfirmed}>Check with airline</span>
          {direct ? (
            <p className="mt-2 text-sm text-hub-ink">
              <strong>{direct.time}.</strong> {direct.note}
            </p>
          ) : legs.length ? (
            <>
              <p className="mt-2 text-sm font-semibold text-hub-ink">The way our notes get you there:</p>
              <ol className="mt-1 list-decimal space-y-1 pl-5 text-sm text-hub-ink">
                {legs.map((leg) => (
                  <li key={`${leg.a}-${leg.b}`}>
                    {hubName(leg.a)} and {hubName(leg.b)}: {leg.options.map((o) => `${o.mode} (${o.time})`).join(', or ')}
                  </li>
                ))}
              </ol>
            </>
          ) : (
            <p className="mt-2 text-sm text-hub-ink">{knownHub ? 'We have no route between these two yet.' : 'We have no notes for this airport yet.'}</p>
          )}
          <p className="mt-2 text-sm">
            <Link to="/getting-around" className={textLink}>
              Compare flights, buses and drives
            </Link>
          </p>
          <button
            type="button"
            disabled={added}
            onClick={() => setFailed(!addFlightRoute(route))}
            className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-xl border border-hub-forest px-4 text-sm font-bold text-hub-forest transition hover:bg-hub-soft disabled:bg-hub-soft"
          >
            {added ? <Check size={16} aria-hidden /> : <Plus size={16} aria-hidden />}
            {added ? 'In My trip, not booked' : 'Add to My trip as unconfirmed'}
          </button>
          <p className="mt-2 text-[13px] text-hub-muted" aria-live="polite">
            {failed ? (
              'Your browser didn’t let us save it. Note the route down instead.'
            ) : added ? (
              <>
                Saved in this browser only. No ticket is held.{' '}
                <Link to="/plan#flights" className={textLink}>
                  View My trip
                </Link>
              </>
            ) : (
              'This keeps a note of the route. It does not reserve or buy anything.'
            )}
          </p>
        </div>

        <div className={resultCard}>
          <p className="text-sm font-bold text-hub-ink">Official airline websites</p>
          <p className="text-[13px] text-hub-muted">
            Not every airline flies every route. List checked {TRANSPORT_CHECKED} against{' '}
            <a href={TRANSPORT_SOURCE.url} target="_blank" rel="noopener noreferrer" className={textLink}>
              {TRANSPORT_SOURCE.label}
            </a>
            .
          </p>
          <ul className="mt-2 grid gap-x-3 sm:grid-cols-2">
            {AIRLINES.map((a) => (
              <li key={a.url}>
                <a href={a.url} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center gap-1.5 text-sm font-semibold text-hub-ink hover:text-hub-accent">
                  {a.name} <ExternalLink size={13} aria-hidden />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </ResultPanel>
  )
}
