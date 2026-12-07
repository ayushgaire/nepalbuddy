import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Calendar, Users, Wallet, MapPin, Map } from 'lucide-react'
import SmartImage from '@/components/SmartImage'
import { getSharedTrip, type SharedTrip } from '@/lib/trips'
import { resolveItem, estimateBudget, kindLabel, type CatalogItem } from '@/lib/catalog'
import Seo from '@/components/Seo'

export default function SharedTripPage() {
  const { token = '' } = useParams()
  const [trip, setTrip] = useState<SharedTrip | null>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'notfound'>('loading')

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const t = await getSharedTrip(token)
        if (cancelled) return
        if (!t) setStatus('notfound')
        else {
          setTrip(t)
          setStatus('ready')
        }
      } catch {
        if (!cancelled) setStatus('notfound')
      }
    })()
    return () => {
      cancelled = true
    }
  }, [token])

  const resolved = useMemo(
    () => (trip ? trip.items.map((i) => resolveItem(i.kind, i.slug)).filter((x): x is CatalogItem => x !== null) : []),
    [trip],
  )
  const budget = useMemo(() => estimateBudget(resolved), [resolved])

  if (status === 'loading') return <div className="container-px py-24 text-center text-ink-400">Loading trip…</div>
  if (status === 'notfound' || !trip) {
    return (
      <div className="container-px py-24 text-center">
        <p className="text-ink-500">This shared trip link isn't valid, or sharing was turned off.</p>
        <Link to="/" className="btn-primary mt-5 inline-flex px-5 py-2.5">
          Explore NepalBuddy
        </Link>
      </div>
    )
  }

  const scheduled = trip.items.filter((i) => i.day_index !== null)
  const maxDay = scheduled.reduce((m, i) => Math.max(m, i.day_index ?? 0), -1)
  const days = Array.from({ length: maxDay + 1 }, (_, d) => ({
    index: d,
    items: trip.items.filter((i) => i.day_index === d).sort((a, b) => a.position - b.position),
  })).filter((d) => d.items.length > 0)
  const unscheduled = trip.items.filter((i) => i.day_index === null).sort((a, b) => a.position - b.position)

  return (
    <div className="pt-16">
      <Seo title={trip.title} description={`A shared Nepal itinerary: ${trip.items.length} places.`} noindex />
      <div className="border-b border-ink-900/[0.07] bg-white">
        <div className="container-px py-10">
          <p className="eyebrow mb-2 inline-flex items-center gap-2">
            <Map size={14} /> Shared itinerary
          </p>
          <h1 className="font-display text-3xl font-bold text-ink-900 sm:text-4xl">{trip.title}</h1>
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-ink-500">
            <span className="inline-flex items-center gap-1">
              <MapPin size={13} /> {trip.items.length} {trip.items.length === 1 ? 'place' : 'places'}
            </span>
            <span className="inline-flex items-center gap-1">
              <Users size={13} /> {trip.party_size} {trip.party_size === 1 ? 'traveller' : 'travellers'}
            </span>
            {trip.start_date && (
              <span className="inline-flex items-center gap-1">
                <Calendar size={13} /> {new Date(trip.start_date).toLocaleDateString()}
              </span>
            )}
          </div>
          {trip.notes && <p className="mt-3 max-w-2xl text-sm text-ink-500">{trip.notes}</p>}
        </div>
      </div>

      <div className="container-px grid gap-8 py-8 lg:grid-cols-[1fr_320px]">
        <div className="space-y-5">
          {trip.items.length === 0 && <p className="text-ink-400">This trip has no places yet.</p>}
          {days.map((day) => (
            <ReadDay key={day.index} label={`Day ${day.index + 1}`} items={day.items} />
          ))}
          {unscheduled.length > 0 && <ReadDay label="Ideas (not scheduled)" items={unscheduled} muted />}
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="card p-5">
            <h2 className="font-display flex items-center gap-2 text-lg font-bold text-ink-900">
              <Wallet size={17} /> Rough budget
            </h2>
            {!budget.hasAny ? (
              <p className="mt-3 text-sm text-ink-400">No priced items to estimate from.</p>
            ) : (
              <dl className="mt-4 space-y-2.5 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="text-ink-500">Trek days</dt>
                  <dd className="font-semibold text-ink-800">{budget.nights.min ? `${budget.nights.min}–${budget.nights.max}` : '—'}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-ink-500">Land cost / person</dt>
                  <dd className="font-semibold text-ink-800">{budget.perPerson.max ? `$${budget.perPerson.min}–$${budget.perPerson.max}` : '—'}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-ink-500">Total ({trip.party_size})</dt>
                  <dd className="font-display text-lg font-bold text-brand-600">
                    {budget.perPerson.max ? `$${budget.perPerson.min * trip.party_size}–$${budget.perPerson.max * trip.party_size}` : '—'}
                  </dd>
                </div>
              </dl>
            )}
            <p className="mt-3 text-[11px] leading-relaxed text-ink-400">
              Indicative land-cost estimate from published figures. Excludes flights &amp; gear. Not a quote.
            </p>
          </div>
          <Link to="/" className="btn-outline mt-4 flex w-full justify-center py-2.5">
            Plan your own trip
          </Link>
        </aside>
      </div>
    </div>
  )
}

function ReadDay({ label, items, muted }: { label: string; items: SharedTrip['items']; muted?: boolean }) {
  return (
    <div className={`rounded-2xl border p-4 ${muted ? 'border-dashed border-ink-900/15 bg-[#faf8f5]' : 'border-ink-900/[0.07] bg-white shadow-card'}`}>
      <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-ink-500">{label}</h3>
      <ul className="space-y-2">
        {items.map((it) => {
          const ci = resolveItem(it.kind, it.slug)
          if (!ci) return null
          return (
            <li key={it.id} className="flex items-center gap-3 rounded-xl border border-ink-900/[0.06] bg-white p-2.5">
              <SmartImage src={ci.image} alt={ci.name} gradient={ci.gradient} className="h-14 w-20 shrink-0 rounded-lg" />
              <div className="min-w-0 flex-1">
                <span className="rounded-full bg-ink-900/5 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-ink-500">
                  {kindLabel(it.kind)}
                </span>
                {ci.href ? (
                  <Link to={ci.href} className="mt-0.5 block truncate font-semibold text-ink-900 hover:text-brand-600">
                    {ci.name}
                  </Link>
                ) : (
                  <span className="mt-0.5 block truncate font-semibold text-ink-900">{ci.name}</span>
                )}
                <p className="flex items-center gap-1 truncate text-xs text-ink-400">
                  <MapPin size={11} /> {ci.sub}
                </p>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
