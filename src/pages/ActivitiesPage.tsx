import { formatEventSession, useBookingListings } from '@/context/BookingListings'
import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { CatalogSearch, CatalogSelect } from '@/components/CatalogFields'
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
const KINDS: { id: string; label: string }[] = [
  { id: 'adventure', label: 'Adventure' },
  { id: 'water', label: 'On the water' },
  { id: 'air', label: 'In the air' },
  { id: 'wildlife', label: 'Wildlife' },
  { id: 'culture', label: 'Culture' },
  { id: 'food', label: 'Food' },
  { id: 'wellness', label: 'Wellness' },
  { id: 'family', label: 'Family' },
]
const kindOf = (a: Activity) => KINDS.find((k) => k.id === a.tags?.[0]) ?? KINDS[0]

export default function ActivitiesPage() {
  const { listings } = useBookingListings()
  const events = listings.filter((listing) => listing.kind === 'event')
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''
  const writeQuery = (v: string) => {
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
      <PageHeader
        title={<>Activities &amp; <em>experiences</em></>}
        subtitle="Explore by activity and book directly with the operator."
      />
      <div className="container-px py-6">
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
        <div className="grid items-end gap-3 md:grid-cols-[2fr_1fr_auto] md:gap-5">
          <CatalogSearch label="Search experiences" placeholder="Activity, place or operator" value={query} onChange={writeQuery} />
          <CatalogSelect label="Activity type" value={kind} onChange={(v) => setKind(v || null)}>
            <option value="">All activities</option>
            {KINDS.map((k) => (
              <option key={k.id} value={k.id}>{k.label} ({activities.filter((a) => a.tags?.includes(k.id)).length})</option>
            ))}
          </CatalogSelect>
          <Link to="/experiences" className="btn-outline min-h-12">
            Guided tours and treks <ArrowUpRight size={16} aria-hidden />
          </Link>
        </div>
        <p role="status" className="my-5 text-sm font-medium text-muted">
          {list.length} {list.length === 1 ? 'experience' : 'experiences'}
        </p>
        {list.length === 0 ? (
          <div className="break-words rounded-2xl border border-dashed border-ink-900/15 p-6 text-center sm:p-10">
            <p className="text-[15px] font-semibold text-ink-900">
              {query.trim() ? <>No experiences matched “{query.trim()}”.</> : 'Nothing of this kind yet.'}
            </p>
            <button
              onClick={() => {
                setParams({}, { replace: true })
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
                {k.label} <span className="font-sans text-[14px] font-semibold text-faint">{items.length}</span>
              </h2>
              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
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
  return (
    <article
      id={act.slug}
      className="flex scroll-mt-24 flex-col rounded-2xl border border-line bg-white p-5 sm:p-6"
    >
      <div className="flex items-start gap-3">
        <div className="min-w-0">
          <h3 className="text-xl font-semibold leading-tight tracking-tight text-ink-900">{act.name}</h3>
          <p className="mt-0.5 text-[13px] font-semibold text-ink-700">{act.operator}</p>
        </div>
      </div>
      <PlaceLine location={act.location} />
      <p className="mb-5 mt-3 text-[15px] leading-relaxed text-muted">{act.description}</p>
      <div className="mt-auto border-t border-ink-900/10 pt-3">
        <BookingActions kind="activity" slug={act.slug} info={act} name={`${act.name}, ${act.operator}`} />
      </div>
    </article>
  )
}
