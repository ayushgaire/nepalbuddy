import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { ArrowLeft, CalendarPlus, Loader2, Wand2 } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import Seo from '@/components/Seo'
import { useTripWorkspace } from '@/hooks/useTripWorkspace'
import { useTripBudget } from '@/hooks/useTripBudget'
import { budgetKey } from '@/lib/tripBudget'
import type { TripItem } from '@/lib/trips'
import { resolveItem } from '@/lib/catalog'
import { dayCountOf, moveToDay, removeDay, reorder, stopsOn, suggestDays } from '@/lib/tripDays'
import { tripCosts } from '@/lib/tripCosts'
import { tripPermits } from '@/lib/tripPermits'
import type { TravelerCategory } from '@/data/travelPrices'
import DayTimeline from '@/components/trips/DayTimeline'
import StopCard from '@/components/trips/StopCard'
import StopControls from '@/components/trips/StopControls'
import AddPlaces from '@/components/trips/AddPlaces'
import CostRollup from '@/components/trips/CostRollup'
import PermitRollup from '@/components/trips/PermitRollup'
import TripBooking from '@/components/trips/TripBooking'
import TrekToolsLink from '@/components/planning/TrekToolsLink'
import TripDetails, { TitleField } from '@/components/trips/TripDetails'
import SharePanel from '@/components/trips/SharePanel'
import PrintSheet from '@/components/trips/PrintSheet'
import { button, card, heading, primaryButton, textLink } from '@/components/trips/styles'

const SECTIONS = [
  ['itinerary', 'Itinerary'],
  ['add', 'Add a stop'],
  ['costs', 'Costs'],
  ['permits', 'Permits'],
  ['share', 'Share and export'],
] as const

export default function TripBuilderPage() {
  const { id = '' } = useParams()
  const { user, loading } = useAuth()

  if (loading) return <Message busy>Loading…</Message>
  if (!user) return <Navigate to="/auth/login" replace />
  return <Workspace key={`${id}:${user.id}`} tripId={id} userId={user.id} />
}

function Message({ children, busy }: { children: React.ReactNode; busy?: boolean }) {
  return (
    <div className="hub min-h-[60vh] bg-hub-bg pt-16" aria-busy={busy}>
      <div className="container-px py-20 text-center text-hub-muted">{children}</div>
    </div>
  )
}

function Workspace({ tripId, userId }: { tripId: string; userId: string }) {
  const { trip, items, status, error, saving, arrange, add, remove, patch, setShareToken, retry } =
    useTripWorkspace(tripId, userId)
  const budget = useTripBudget(budgetKey(userId, tripId))
  const [extraDays, setExtraDays] = useState(0)
  const [visitor, setVisitor] = useState<TravelerCategory | ''>('')
  const [announcement, setAnnouncement] = useState('')
  const root = useRef<HTMLDivElement>(null)
  const focus = useRef<{ id: string; act: string } | null>(null)

  const costs = useMemo(() => tripCosts(items, trip?.party_size ?? 1, visitor), [items, trip?.party_size, visitor])
  const permits = useMemo(() => tripPermits(items), [items])

  // A moved stop is a new spot in the page, so put focus back on the control used.
  useLayoutEffect(() => {
    const target = focus.current
    if (!target) return
    focus.current = null
    const card = root.current?.querySelector(`[data-stop="${target.id}"]`)
    const control = card?.querySelector<HTMLButtonElement>(`[data-act="${target.act}"]`)
    const usable = control && !control.disabled ? control : card?.querySelector<HTMLSelectElement>('[data-act="day"]')
    ;(usable ?? root.current?.querySelector<HTMLElement>('#itinerary-title'))?.focus()
  }, [items])

  if (status === 'loading') return <Message busy>Loading trip…</Message>
  if (status === 'failed') {
    return (
      <Message>
        <p>We couldn’t load this trip. Check your connection and try again.</p>
        <button type="button" className={`${primaryButton} mt-5`} onClick={retry}>Try again</button>
      </Message>
    )
  }
  if (status === 'notfound' || !trip) {
    return (
      <Message>
        <p>This trip doesn’t exist, or it isn’t yours.</p>
        <Link to="/trips" className={`${button} mt-5`}><ArrowLeft size={16} aria-hidden /> Back to your trips</Link>
      </Message>
    )
  }

  const dayCount = Math.max(dayCountOf(items), extraDays)
  const loose = stopsOn(items, null)
  const nameOf = (stop: TripItem) => resolveItem(stop.kind, stop.slug)?.name ?? 'this stop'

  function change(stop: TripItem, act: string, next: (current: TripItem[]) => TripItem[]) {
    const after = next(items)
    const moved = after.find((i) => i.id === stop.id)!
    const group = stopsOn(after, moved.day_index)
    const where = moved.day_index === null ? 'stops without a day' : `day ${moved.day_index + 1}`
    setAnnouncement(`${nameOf(stop)}: number ${group.findIndex((i) => i.id === stop.id) + 1} of ${group.length} in ${where}.`)
    focus.current = { id: stop.id, act }
    arrange(next)
  }

  function renderStop(stop: TripItem, index: number, group: TripItem[]) {
    return (
      <StopCard key={stop.id} stop={stop}>
        <StopControls
          name={nameOf(stop)}
          day={stop.day_index}
          dayCount={dayCount}
          first={index === 0}
          last={index === group.length - 1}
          onStep={(step) => change(stop, step < 0 ? 'up' : 'down', (c) => reorder(c, stop.id, step))}
          onDay={(day) => change(stop, 'day', (c) => moveToDay(c, stop.id, day))}
          onRemove={() => {
            setAnnouncement(`${nameOf(stop)} removed.`)
            focus.current = { id: stop.id, act: 'remove' }
            remove(stop.id)
          }}
        />
      </StopCard>
    )
  }

  // For actions whose own button disappears once they have run.
  const focusItinerary = () => root.current?.querySelector<HTMLElement>('#itinerary-title')?.focus()

  function dropDay(day: number) {
    focusItinerary()
    setExtraDays(dayCount - 1)
    setAnnouncement(`Day ${day + 1} removed.`)
    arrange((c) => removeDay(c, day))
  }

  return (
    <div ref={root} className="hub bg-hub-bg pt-16 print:bg-white print:pt-0">
      <Seo title={trip.title} noindex />
      <div className="print:hidden">
        <header className="border-b border-hub-line bg-hub-surface">
          <div className="container-px py-5 sm:py-7">
            <Link to="/trips" className={textLink}><ArrowLeft size={15} aria-hidden /> Your trips</Link>
            <h1 className="sr-only">{trip.title}</h1>
            <div className="mt-1 max-w-3xl"><TitleField title={trip.title} onSave={(title) => patch({ title })} /></div>
            <p className="mt-1 text-sm text-hub-muted">
              {items.length} {items.length === 1 ? 'stop' : 'stops'}, {dayCount} {dayCount === 1 ? 'day' : 'days'} planned, {trip.party_size} {trip.party_size === 1 ? 'traveller' : 'travellers'}
              <span role="status" className="ml-3 font-bold text-hub-forest">{saving ? 'Saving…' : ''}</span>
            </p>
            <nav aria-label="Trip sections" className="mt-3 flex flex-wrap gap-x-5">
              {SECTIONS.map(([anchor, label]) => (
                <a key={anchor} href={`#${anchor}`} className={textLink}>{label}</a>
              ))}
            </nav>
          </div>
        </header>

        <p aria-live="polite" className="sr-only">{announcement}</p>

        <div className="container-px grid gap-6 py-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-8 lg:py-8">
          <div className="min-w-0 space-y-6">
            {error && <p role="alert" className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}

            <section id="itinerary" aria-labelledby="itinerary-title">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 id="itinerary-title" tabIndex={-1} className={heading}>Itinerary</h2>
                <div className="flex flex-wrap gap-2">
                  {loose.length > 0 && (
                    <button type="button" className={button} onClick={() => { focusItinerary(); setAnnouncement('Days suggested.'); arrange(suggestDays) }} aria-describedby="suggest-help">
                      <Wand2 size={16} aria-hidden /> Suggest days
                    </button>
                  )}
                  <button type="button" className={button} onClick={() => setExtraDays(dayCount + 1)}>
                    <CalendarPlus size={16} aria-hidden /> Add a day
                  </button>
                </div>
              </div>
              {loose.length > 0 && (
                <p id="suggest-help" className="mt-2 text-[13px] text-hub-muted">
                  Suggest days gives each destination the next free day (longer routes keep their listed minimum) and puts
                  stays and activities with the destination above them. Change anything afterwards.
                </p>
              )}
              <div className="mt-4">
                {dayCount === 0 ? (
                  <p className={`${card} border-dashed p-4 text-sm text-hub-muted`}>
                    {items.length
                      ? 'No days yet. Choose a day on a stop below, or use Suggest days.'
                      : 'No stops yet. Add the first one below.'}
                  </p>
                ) : (
                  <DayTimeline
                    stops={items}
                    dayCount={dayCount}
                    startDate={trip.start_date}
                    renderStop={renderStop}
                    emptyDayAction={(day) => (
                      <button type="button" className={textLink} onClick={() => dropDay(day)}>Remove day {day + 1}</button>
                    )}
                  />
                )}
                {dayCount > 0 && (
                  <p className="mt-3 text-[13px] text-hub-muted">A day is saved once it has a stop.</p>
                )}
              </div>
              {loose.length > 0 && (
                <div className="mt-6">
                  <h3 className="font-display text-xl font-medium text-hub-ink">Not on a day yet</h3>
                  <ul className="mt-2 space-y-2">{loose.map((s, i) => renderStop(s, i, loose))}</ul>
                </div>
              )}
            </section>

            <AddPlaces inTrip={items} onAdd={(item) => { setAnnouncement(`${item.name} added.`); add(item) }} />
            <CostRollup costs={costs} partySize={trip.party_size} visitor={visitor} onVisitor={setVisitor} budget={budget} />
            <PermitRollup permits={permits} />
            <TripBooking trip={trip} items={items} />
            {[...new Set(items.filter((i) => i.kind === 'destination').map((i) => i.slug))].map((slug) => (
              <TrekToolsLink key={slug} slug={slug} label={resolveItem('destination', slug)?.name} />
            ))}
          </div>

          <aside className="space-y-6 lg:self-start">
            <TripDetails trip={trip} onSave={patch} />
            <SharePanel trip={trip} stops={items} onToken={setShareToken} />
          </aside>
        </div>
      </div>
      <PrintSheet trip={trip} stops={items} costs={costs} permits={permits} budget={budget.budget} />
    </div>
  )
}
