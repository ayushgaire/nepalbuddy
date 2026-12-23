import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDownUp, Bus, Car, Plane, Truck, ExternalLink } from 'lucide-react'
import { HUBS, hubName, planRoute, type HubId, type HubRoute, type RouteMode } from '@/data/routes'
import { cn } from '@/lib/utils'

const MODE: Record<RouteMode, { icon: typeof Plane; label: string }> = {
  flight: { icon: Plane, label: 'Fly' },
  bus: { icon: Bus, label: 'Bus' },
  drive: { icon: Car, label: 'Car' },
  jeep: { icon: Truck, label: 'Jeep' },
}

const mapsUrl = (from: HubId, to: HubId) =>
  `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(`${hubName(from)}, Nepal`)}&destination=${encodeURIComponent(`${hubName(to)}, Nepal`)}`

/* Pick two places, see every way between them. Booking stays with the
   airline or bus company: the buttons jump to the lists on /getting-around. */
export default function RouteFinder({ compact = false, initial = ['kathmandu', 'pokhara'] as [HubId, HubId] }: { compact?: boolean; initial?: [HubId, HubId] }) {
  const [from, setFrom] = useState<HubId>(initial[0])
  const [to, setTo] = useState<HubId>(initial[1])
  const legs = from === to ? [] : planRoute(from, to)

  // Lay each leg out in travel order.
  let at = from
  const ordered = legs.map((r) => {
    const leg = { route: r, from: at, to: r.a === at ? r.b : r.a }
    at = leg.to
    return leg
  })

  const select = (value: HubId, set: (v: HubId) => void, label: string) => (
    <label className="min-w-0 flex-1">
      <span className="mb-1 block text-[11px] font-bold uppercase tracking-[0.14em] text-faint">{label}</span>
      <select
        value={value}
        onChange={(e) => set(e.target.value as HubId)}
        className="min-h-12 w-full cursor-pointer rounded-xl border border-line bg-paper px-3 text-[15px] font-semibold text-ink-900 outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
      >
        {HUBS.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}
      </select>
    </label>
  )

  return (
    <div>
      <div className="flex items-end gap-2">
        {select(from, setFrom, 'From')}
        <button
          type="button"
          onClick={() => { setFrom(to); setTo(from) }}
          aria-label="Swap from and to"
          className="mb-1 grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line bg-surface text-ink-700 transition hover:border-brand-300 hover:text-brand-600"
        >
          <ArrowDownUp size={16} aria-hidden />
        </button>
        {select(to, setTo, 'To')}
      </div>

      <div className="mt-3 space-y-3" aria-live="polite">
        {from === to && <p className="rounded-xl bg-canvas p-3 text-[14px] text-muted">Pick two different places.</p>}
        {from !== to && !ordered.length && <p className="rounded-xl bg-canvas p-3 text-[14px] text-muted">No route in our notes yet.</p>}
        {ordered.map((leg) => (
          <Leg key={`${leg.from}-${leg.to}`} route={leg.route} from={leg.from} to={leg.to} showVia={ordered.length > 1} compact={compact} />
        ))}
      </div>
    </div>
  )
}

function Leg({ route, from, to, showVia, compact }: { route: HubRoute; from: HubId; to: HubId; showVia: boolean; compact: boolean }) {
  return (
    <div>
      {showVia && <p className="mb-1.5 text-[12px] font-bold text-ink-700">{hubName(from)} to {hubName(to)}</p>}
      <ul className={cn('grid gap-2', !compact && 'sm:grid-cols-2 lg:grid-cols-3')}>
        {route.options.map((o) => {
          const { icon: Icon, label } = MODE[o.mode]
          return (
            <li key={o.mode} className="flex items-start gap-3 rounded-xl border border-line bg-surface p-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-500/10 text-brand-600">
                <Icon size={18} aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-baseline justify-between gap-x-2">
                  <span className="text-[14px] font-bold text-ink-900">{label}</span>
                  <span className="text-[14px] font-bold tabular-nums text-brand-700">{o.time}</span>
                </span>
                {o.note && <span className="mt-0.5 block text-[12px] leading-snug text-muted">{o.note}</span>}
                <span className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[12px] font-bold">
                  {o.book === 'airlines' && <Link to="/getting-around#airlines" className="text-brand-600 hover:text-brand-700">Airlines to book</Link>}
                  {o.book === 'bus' && <Link to="/getting-around#buses" className="text-brand-600 hover:text-brand-700">Bus tickets</Link>}
                  {o.mode !== 'flight' && (
                    <a href={mapsUrl(from, to)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-ink-700 hover:text-brand-600">
                      Directions <ExternalLink size={11} aria-hidden />
                    </a>
                  )}
                </span>
              </span>
            </li>
          )
        })}
      </ul>
      <p className="mt-1.5 text-[11px] text-faint">
        Typical times, not timetables. Source:{' '}
        {route.source.url ? (
          <a href={route.source.url} target="_blank" rel="noopener noreferrer" className="underline">{route.source.label}</a>
        ) : (
          route.source.label
        )}
      </p>
    </div>
  )
}
