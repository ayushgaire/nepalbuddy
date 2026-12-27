import { Link } from 'react-router-dom'
import { Plane } from 'lucide-react'
import { HUB_ROUTES, type HubId } from '@/data/routes'
import { SOURCES } from '@/data/planningSources'
import type { StripId, TrekPlan } from '@/data/trekPlanning'
import { dateFrom, formatDay } from '@/lib/tripDays'
import { nepalToday } from '@/lib/travelDesk'
import { HubSection, card, textLink } from '@/components/destination/ui'
import { Field, SafetyNotice, Sources, Stat } from './shared'

const STRIPS: Record<StripId, { title: string; hub?: HubId }> = {
  lukla: { title: 'Lukla flights', hub: 'lukla' },
  jomsom: { title: 'Jomsom flights', hub: 'jomsom' },
  rara: { title: 'Talcha (Rara) flights', hub: 'rara' },
  juphal: { title: 'Juphal (Dolpo) flights', hub: 'juphal' },
  tumlingtar: { title: 'Tumlingtar flights', hub: 'tumlingtar' },
  east: { title: 'Flights to the far east' },
}

/** Our own route note for the flight into this airstrip. */
function routeNote(hub: HubId | undefined): string | undefined {
  const route = HUB_ROUTES.find((r) => r.b === hub)
  return route?.options.find((o) => o.mode === 'flight')?.note
}

interface Props {
  plan: TrekPlan
  tripDays: number | null
  buffer: string
  bufferDays: number
  bufferError?: string
  departure: string
  onBuffer: (value: string) => void
  onDeparture: (value: string) => void
}

export default function FlightBuffer({ plan, tripDays, buffer, bufferDays, bufferError, departure, onBuffer, onDeparture }: Props) {
  const strip = plan.strip && STRIPS[plan.strip]
  if (!strip) {
    return (
      <HubSection id="flights" eyebrow="Weather buffer" title="Spare days">
        <p className="max-w-2xl text-hub-ink">
          Our route for this trek does not depend on a mountain airstrip. Roads are also affected by weather, so a spare day
          before an international flight is still worth considering.
        </p>
        <div className="mt-4 max-w-xs">
          <BufferField buffer={buffer} error={bufferError} onBuffer={onBuffer} />
        </div>
      </HubSection>
    )
  }

  const note = routeNote(strip.hub)
  const today = nepalToday()
  const past = departure !== '' && departure < today
  const latest = !past && tripDays !== null ? dateFrom(departure || null, -(tripDays + bufferDays)) : null
  const tooLate = latest !== null && latest < (dateFrom(today) as Date)

  return (
    <HubSection
      id="flights"
      eyebrow="Weather buffer"
      title={strip.title}
      intro={plan.flightOptional ? 'A flight is one way in or out on this route. If you take it, plan for it not leaving on the day.' : 'Plan for this flight not leaving on the day.'}
    >
      <SafetyNotice>
        <strong>General guidance, not a forecast.</strong> UK government travel advice says internal flights in high mountain
        areas can be delayed by poor weather and that cancellations are common. We have no live flight status or delay
        figures. Check with the airline and your operator, and keep insurance that covers delays.
      </SafetyNotice>

      {note && (
        <p className={`${card} mt-4 flex items-start gap-3 p-4 text-sm text-hub-ink`}>
          <Plane size={18} className="mt-0.5 shrink-0 text-brand-500" aria-hidden />
          <span>
            {note} <span className="text-hub-muted">(NepalBuddy route notes, not a timetable.)</span>
          </span>
        </p>
      )}

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:max-w-2xl">
        <BufferField buffer={buffer} error={bufferError} onBuffer={onBuffer} />
        <Field
          label="Flight home from Nepal (optional)"
          help="Used to work back the last day you could start."
          error={past ? 'That date has passed. Choose a future date.' : undefined}
        >
          {(props) => <input {...props} type="date" min={today} value={departure} onChange={(e) => onDeparture(e.target.value)} />}
        </Field>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2" role="status">
        <Stat
          label="Days to set aside"
          value={tripDays === null ? 'Not known' : `${tripDays + bufferDays}`}
          note={tripDays === null ? 'Enter your trail days under Budget and cash.' : `${tripDays} on the route plus ${bufferDays} spare.`}
        />
        {latest && (
          <Stat
            label="Start the route no later than"
            value={formatDay(latest)}
            note={tooLate ? 'That day has already passed: this plan does not fit before your flight.' : 'Leaves your spare days before the flight home.'}
          />
        )}
      </div>

      <p className="mt-3 text-sm text-hub-muted">
        We have no official figure for how many spare days are enough, so the number is yours to choose.
      </p>
      <Link to="/getting-around" className={textLink}>Airlines and road alternatives</Link>
      <Sources list={[SOURCES.fcdo]} />
    </HubSection>
  )
}

function BufferField({ buffer, error, onBuffer }: { buffer: string; error?: string; onBuffer: (v: string) => void }) {
  return (
    <Field label="Spare days you will keep" error={error} help="0 to 14.">
      {(props) => (
        <input {...props} type="number" inputMode="numeric" min={0} max={14} value={buffer} placeholder="0" onChange={(e) => onBuffer(e.target.value)} />
      )}
    </Field>
  )
}
