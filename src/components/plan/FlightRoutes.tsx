import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ExternalLink, Plane, X } from 'lucide-react'
import { removeFlightRoute, useFlightRoutes } from '@/lib/flightRoutes'
import { airportLabel, formatDay } from '@/lib/travelDesk'
import { AIRLINES } from '@/data/transport'

/* Routes added from the home Travel Desk. They are reminders, not bookings,
   and are stored only in this browser. */
export default function FlightRoutes() {
  const routes = useFlightRoutes()
  const [failed, setFailed] = useState(false)

  return (
    <section id="flights" aria-labelledby="flights-h" className="mt-5 scroll-mt-24 rounded-token-xl border border-line bg-surface p-4 sm:p-5 print:hidden">
      <h2 id="flights-h" className="flex items-center gap-2 font-display text-xl font-bold">
        <Plane size={18} className="text-brand-600" aria-hidden /> Flights to confirm
        <span className="text-sm font-semibold text-muted">{routes.length}</span>
      </h2>
      {routes.length === 0 ? (
        <p className="mt-2 text-sm text-muted">
          Routes you add from the Travel Desk appear here.{' '}
          <Link to="/?desk=flights#travel-desk" className="font-semibold text-brand-700 underline">
            Check a flight route
          </Link>
        </p>
      ) : (
        <>
          <p className="mt-1 text-sm text-muted">No ticket is booked or held. Saved in this browser only.</p>
          <ul className="mt-3 grid gap-2">
            {routes.map((r) => (
              <li key={r.id} className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-line bg-paper p-3">
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-semibold text-ink-900">
                    {airportLabel(r.from)} to {airportLabel(r.to)}
                  </p>
                  <p className="text-[13px] text-muted">
                    {formatDay(r.depart)}
                    {r.ret && `, back ${formatDay(r.ret)}`} · {r.passengers} {r.passengers === 1 ? 'passenger' : 'passengers'}
                  </p>
                </div>
                <span className="rounded-full bg-canvas px-2.5 py-1 text-[12px] font-semibold text-ink-700">Not booked</span>
                <button
                  type="button"
                  onClick={() => setFailed(!removeFlightRoute(r.id))}
                  aria-label={`Remove ${airportLabel(r.from)} to ${airportLabel(r.to)}`}
                  className="grid h-11 w-11 place-items-center rounded-full text-muted hover:bg-ink-900/5"
                >
                  <X size={16} aria-hidden />
                </button>
              </li>
            ))}
          </ul>
          {failed && <p role="alert" className="mt-2 text-sm font-semibold text-red-700">Your browser didn’t let us remove it.</p>}
          <p className="mt-3 text-[13px] text-muted">Book on an airline’s own website:</p>
          <p className="flex flex-wrap gap-x-4">
            {AIRLINES.map((a) => (
              <a key={a.url} href={a.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1 text-[13px] font-semibold text-brand-700 underline">
                {a.name} <ExternalLink size={12} aria-hidden />
              </a>
            ))}
          </p>
        </>
      )}
    </section>
  )
}
