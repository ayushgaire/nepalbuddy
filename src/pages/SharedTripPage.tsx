import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Printer } from 'lucide-react'
import Seo from '@/components/Seo'
import { getSharedTrip, type SharedTrip } from '@/lib/trips'
import { dateFrom, dayCountOf, formatDay, stopsOn } from '@/lib/tripDays'
import { tripCosts } from '@/lib/tripCosts'
import { tripPermits } from '@/lib/tripPermits'
import type { TravelerCategory } from '@/data/travelPrices'
import DayTimeline from '@/components/trips/DayTimeline'
import StopCard from '@/components/trips/StopCard'
import CostRollup from '@/components/trips/CostRollup'
import PermitRollup from '@/components/trips/PermitRollup'
import PrintSheet from '@/components/trips/PrintSheet'
import { button, card, heading, primaryButton } from '@/components/trips/styles'

type State = { status: 'loading' | 'invalid' | 'failed' } | { status: 'ready'; trip: SharedTrip }

export default function SharedTripPage() {
  const { token = '' } = useParams()
  const [state, setState] = useState<State>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)
  const [visitor, setVisitor] = useState<TravelerCategory | ''>('')

  useEffect(() => {
    let cancelled = false
    setState({ status: 'loading' })
    ;(async () => {
      try {
        const trip = await getSharedTrip(token)
        if (!cancelled) setState(trip ? { status: 'ready', trip } : { status: 'invalid' })
      } catch (e) {
        // 22P02: the token isn't even the right shape, so retrying won't help.
        const invalid = (e as { code?: string }).code === '22P02'
        if (!cancelled) setState({ status: invalid ? 'invalid' : 'failed' })
      }
    })()
    return () => {
      cancelled = true
    }
  }, [token, attempt])

  if (state.status !== 'ready') {
    return (
      <div className="hub min-h-[60vh] bg-hub-bg pt-16" aria-busy={state.status === 'loading'}>
        <Seo title="Shared trip" noindex />
        <div className="container-px py-20 text-center text-hub-muted">
          {state.status === 'loading' && <p>Loading trip…</p>}
          {state.status === 'invalid' && (
            <>
              <h1 className={heading}>This link doesn’t open a trip</h1>
              <p className="mt-2">It may be mistyped, or the owner has stopped sharing it.</p>
              <Link to="/" className={`${primaryButton} mt-5`}>Explore NepalBuddy</Link>
            </>
          )}
          {state.status === 'failed' && (
            <>
              <h1 className={heading}>The trip didn’t load</h1>
              <p className="mt-2">Check your connection and try again.</p>
              <button type="button" className={`${primaryButton} mt-5`} onClick={() => setAttempt((n) => n + 1)}>Try again</button>
            </>
          )}
        </div>
      </div>
    )
  }

  const { trip } = state
  const dayCount = dayCountOf(trip.items)
  const loose = stopsOn(trip.items, null)
  const start = dateFrom(trip.start_date)
  const costs = tripCosts(trip.items, trip.party_size, visitor)
  const permits = tripPermits(trip.items)

  return (
    <div className="hub bg-hub-bg pt-16 print:bg-white print:pt-0">
      <Seo title={trip.title} description={`A shared Nepal itinerary with ${trip.items.length} stops.`} noindex />
      <div className="print:hidden">
        <header className="border-b border-hub-line bg-hub-surface">
          <div className="container-px py-7 sm:py-10">
            <p className="text-sm font-bold text-brand-700">Shared itinerary, read only</p>
            <h1 className="mt-1 max-w-3xl break-words font-display text-[30px] font-medium leading-tight tracking-[-0.015em] text-hub-ink sm:text-[42px]">
              {trip.title}
            </h1>
            <p className="mt-2 text-sm text-hub-muted">
              {trip.items.length} {trip.items.length === 1 ? 'stop' : 'stops'}, {trip.party_size} {trip.party_size === 1 ? 'traveller' : 'travellers'}
              {start && `, starting ${formatDay(start)}`}
            </p>
            {trip.notes && <p className="mt-3 max-w-2xl whitespace-pre-wrap break-words text-hub-ink">{trip.notes}</p>}
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" className={button} onClick={() => window.print()}>
                <Printer size={16} aria-hidden /> Print or save as PDF
              </button>
              <Link to="/plan" className={button}>Plan your own trip</Link>
            </div>
          </div>
        </header>

        <div className="container-px grid gap-6 py-6 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-8 lg:py-8">
          <section aria-labelledby="itinerary-title" className="min-w-0">
            <h2 id="itinerary-title" className={`${heading} mb-4`}>Itinerary</h2>
            {!trip.items.length && <p className={`${card} border-dashed p-4 text-sm text-hub-muted`}>This trip has no stops yet.</p>}
            {dayCount > 0 && (
              <DayTimeline
                stops={trip.items}
                dayCount={dayCount}
                startDate={trip.start_date}
                renderStop={(stop) => <StopCard key={stop.id} stop={stop} />}
              />
            )}
            {loose.length > 0 && (
              <div className={dayCount ? 'mt-6' : ''}>
                <h3 className="font-display text-xl font-medium text-hub-ink">Not on a day yet</h3>
                <ul className="mt-2 space-y-2">{loose.map((stop) => <StopCard key={stop.id} stop={stop} />)}</ul>
              </div>
            )}
          </section>
          <div className="min-w-0 space-y-6">
            <CostRollup costs={costs} partySize={trip.party_size} visitor={visitor} onVisitor={setVisitor} />
            <PermitRollup permits={permits} />
          </div>
        </div>
      </div>
      <PrintSheet trip={trip} stops={trip.items} costs={costs} permits={permits} />
    </div>
  )
}
