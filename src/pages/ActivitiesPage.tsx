import { formatEventSession, useBookingListings } from '@/context/BookingListings'
import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ChevronRight, Compass, Flower2, Landmark, Mountain, PawPrint, Plane, Search as SearchIcon, Users, UtensilsCrossed, Waves, X, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Activity } from '@/data/types'
import { activities } from '@/data/activities'
import PlaceLine from '@/components/listings/PlaceLine'
import Seo from '@/components/Seo'
import { ROUTE_META } from '@/lib/routeMeta'
import { PageHeader } from '@/components/layout/PageHeader'
import BookingActions from '@/components/listings/BookingActions'
import ListYourBusiness from '@/components/business/ListYourBusiness'
import ReportError from '@/components/ReportError'

/* Kinds of thing to do. An activity's first tag is its home group; any tag
   matches the filter, so a family rafting trip shows under Water and Family. */
const KINDS: { id: string; label: string; icon: LucideIcon; tone: string }[] = [
  { id: 'adventure', label: 'Adventure', icon: Mountain, tone: 'bg-brand-50 text-brand-600' },
  { id: 'water', label: 'On the water', icon: Waves, tone: 'bg-sky-50 text-sky-700' },
  { id: 'air', label: 'In the air', icon: Plane, tone: 'bg-indigo-50 text-indigo-700' },
  { id: 'wildlife', label: 'Wildlife', icon: PawPrint, tone: 'bg-emerald-50 text-emerald-700' },
  { id: 'culture', label: 'Culture', icon: Landmark, tone: 'bg-brass-50 text-brass-700' },
  { id: 'food', label: 'Food', icon: UtensilsCrossed, tone: 'bg-orange-50 text-orange-700' },
  { id: 'wellness', label: 'Wellness', icon: Flower2, tone: 'bg-rose-50 text-rose-700' },
  { id: 'family', label: 'Family', icon: Users, tone: 'bg-teal-50 text-teal-700' },
]
const kindOf = (a: Activity) => KINDS.find((k) => k.id === a.tags?.[0]) ?? KINDS[0]

export default function ActivitiesPage() {
  const { listings } = useBookingListings()
  const events = listings.filter((listing) => listing.kind === 'event')
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState(params.get('q') ?? '')
  useEffect(() => setQuery(params.get('q') ?? ''), [params])
  const writeQuery = (v: string) => {
    setQuery(v)
    const next = new URLSearchParams(params)
    if (v) next.set('q', v)
    else next.delete('q')
    setParams(next, { replace: true })
  }

  const kind = params.get('kind')
  const setKind = (k: string | null) => {
    const next = new URLSearchParams(params)
    if (k) next.set('kind', k)
    else next.delete('kind')
    setParams(next, { replace: true })
  }

  const list = useMemo(() => {
    const q = query.trim().toLowerCase()
    return activities.filter((a) => {
      if (kind && !a.tags?.includes(kind)) return false
      if (q && !`${a.name} ${a.operator} ${a.location} ${a.description}`.toLowerCase().includes(q)) return false
      return true
    })
  }, [query, kind])
  const groups = kind
    ? KINDS.filter((k) => k.id === kind).map((k) => ({ k, items: list }))
    : KINDS.map((k) => ({ k, items: list.filter((a) => kindOf(a).id === k.id) })).filter((g) => g.items.length)


  return (
    <div className="pt-16">
      <Seo {...ROUTE_META['/activities']} />
      <PageHeader image="/images/mardi-himal.jpg" position="50% 50%"
        eyebrow="Things to do in Nepal"
        title={<>Activities &amp; <em>experiences</em></>}
        subtitle="Pick a kind, then book direct with the named operator."
      />
      <div className="container-px py-8">
        <Link
          to="/experiences"
          className="mb-6 flex items-center gap-3 rounded-2xl border border-brand-200 bg-brand-50/60 p-4 transition hover:border-brand-300 hover:shadow-card"
        >
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-500/10 text-brand-600">
            <Compass size={18} aria-hidden />
          </span>
          <span className="flex-1">
            <span className="block font-semibold text-ink-900">Experiences from verified operators</span>
            <span className="block text-sm text-ink-600">Guided tours and treks you can request with real dates, prices and availability.</span>
          </span>
          <ChevronRight size={18} className="shrink-0 text-ink-400" />
        </Link>
        {events.length > 0 && (
          <section className="mb-8" aria-labelledby="events">
            <h2 id="events" className="mb-3 font-display text-2xl font-bold">Upcoming events</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {events.map((event) => event.event_start && event.official_url && (
                <article key={event.slug} className="flex flex-col gap-2 break-words rounded-2xl border border-ink-900/10 bg-white p-4">
                  <h3 className="font-semibold">{event.title}</h3>
                  <p className="mb-auto text-sm text-ink-600">{event.provider_name} · {formatEventSession(event.event_start)}</p>
                  <BookingActions kind="event" slug={event.slug} name={event.title}
                    info={{ bookingKind: 'request', bookingUrl: event.official_url }} label="Open event website" />
                </article>
              ))}
            </div>
          </section>
        )}
        <div className="flex h-12 max-w-xl items-center gap-2 rounded-full border border-ink-900/10 bg-white pl-4 pr-1 focus-within:border-brand-400 focus-within:ring-2 focus-within:ring-brand-500/20">
          <SearchIcon size={18} className="shrink-0 text-ink-400" />
          <input
            value={query}
            onChange={(e) => writeQuery(e.target.value)}
            placeholder="Activity, operator or place"
            aria-label="Search experiences"
            className="min-w-0 flex-1 bg-transparent focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => writeQuery('')}
              aria-label="Clear search"
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-ink-500 hover:bg-ink-900/5 hover:text-ink-900"
            >
              <X size={15} />
            </button>
          )}
        </div>

        <div role="group" aria-label="Kind of activity" className="mt-4 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] sm:flex-wrap">
          <button
            type="button"
            aria-pressed={!kind}
            onClick={() => setKind(null)}
            className={cn('shrink-0 whitespace-nowrap rounded-full border px-3 py-2 text-[13px] font-semibold transition sm:px-4 sm:text-sm', !kind ? 'border-ink-900 bg-ink-900 text-white' : 'border-ink-900/10 bg-white text-ink-600 hover:border-ink-900/25')}
          >
            All <span className="font-normal opacity-70">{activities.length}</span>
          </button>
          {KINDS.map((k) => (
            <button
              key={k.id}
              type="button"
              aria-pressed={kind === k.id}
              onClick={() => setKind(kind === k.id ? null : k.id)}
              className={cn('inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-2 text-[13px] font-semibold transition sm:px-4 sm:text-sm', kind === k.id ? 'border-ink-900 bg-ink-900 text-white' : 'border-ink-900/10 bg-white text-ink-600 hover:border-ink-900/25')}
            >
              <k.icon size={14} aria-hidden /> {k.label}{' '}
              <span className="font-normal opacity-70">{activities.filter((a) => a.tags?.includes(k.id)).length}</span>
            </button>
          ))}
        </div>

        <p role="status" className="my-4 text-sm font-medium text-ink-600">
          {list.length} {list.length === 1 ? 'experience' : 'experiences'}
        </p>
        {list.length === 0 ? (
          <div className="break-words rounded-2xl border border-dashed border-ink-900/15 p-6 text-center sm:p-10">
            <p className="text-[15px] font-semibold text-ink-900">
              {query.trim() ? <>No experiences matched “{query.trim()}”.</> : 'Nothing of this kind yet.'}
            </p>
            <button
              onClick={() => {
                writeQuery('')
                setKind(null)
              }}
              className="mt-4 rounded-full bg-ink-900 px-4 py-2 text-[13px] font-bold text-white hover:bg-brand-600"
            >
              Show everything
            </button>
          </div>
        ) : (
        <div className="space-y-8">
          {groups.map(({ k, items }) => (
            <section key={k.id} aria-labelledby={`kind-${k.id}`}>
              <h2 id={`kind-${k.id}`} className="mb-3 flex items-center gap-2.5 h-luxe text-[22px] text-ink-900 sm:text-[26px]">
                <span className={cn('grid h-9 w-9 place-items-center rounded-full', k.tone)}><k.icon size={18} aria-hidden /></span>
                {k.label} <span className="font-sans text-[14px] font-semibold text-faint">{items.length}</span>
              </h2>
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {items.map((act) => <ActivityRow key={act.slug} act={act} />)}
              </div>
            </section>
          ))}
        </div>
        )}

        <p className="mt-6 text-xs leading-relaxed text-ink-500">
          Operator details are provider-published and were checked on each operator's own site in December 2026. Confirm prices, dates
          and safety arrangements directly with each operator — NepalBuddy takes no payment.
        </p>
        <div className="mt-2"><ReportError context="Activities" /></div>

        <ListYourBusiness />
      </div>
    </div>
  )
}

function ActivityRow({ act }: { act: Activity }) {
  const k = kindOf(act)
  return (
    <article
      id={act.slug}
      className="flex scroll-mt-24 flex-col rounded-2xl border border-ink-900/[0.07] bg-white p-4 shadow-card transition hover:shadow-lift"
    >
      <div className="flex items-start gap-3">
        <span className={cn('grid h-9 w-9 shrink-0 place-items-center rounded-full', k.tone)}><k.icon size={17} aria-hidden /></span>
        <div className="min-w-0">
          <h3 className="font-bold leading-tight text-ink-900">{act.name}</h3>
          <p className="mt-0.5 text-[13px] font-semibold text-ink-700">{act.operator}</p>
        </div>
      </div>
      <PlaceLine location={act.location} />
      <p className="mb-3 mt-2 text-[14px] leading-snug text-ink-600">{act.description}</p>
      <div className="mt-auto border-t border-ink-900/10 pt-3">
        <BookingActions kind="activity" slug={act.slug} info={act} name={`${act.name}, ${act.operator}`} />
      </div>
    </article>
  )
}
