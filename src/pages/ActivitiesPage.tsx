import { formatEventSession, useBookingListings } from '@/context/BookingListings'
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { MapPin, Search as SearchIcon, X } from 'lucide-react'
import { activities } from '@/data/activities'
import { categoryGradient } from '@/lib/images'
import { useHashHighlight } from '@/lib/useHashHighlight'
import SmartImage from '@/components/SmartImage'
import { destinations } from '@/data/destinations'
import Seo from '@/components/Seo'
import { PageHeader } from './HotelsPage'
import BookingActions from '@/components/listings/BookingActions'
import SectionCallout from '@/components/listings/SectionCallout'
import ReportError from '@/components/ReportError'

/* A photo that belongs to a place page, not to the operator: say so. */
const AREA_PHOTOS = new Set(destinations.map((d) => d.image))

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

  const list = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return activities
    return activities.filter((a) =>
      `${a.name} ${a.operator} ${a.location} ${a.description}`.toLowerCase().includes(q),
    )
  }, [query])

  useHashHighlight([list.length])

  return (
    <div className="pt-16">
      <Seo
        title="Things to do in Nepal"
        description="Paragliding, rafting, jungle safaris, scenic flights, cooking classes and more — booked direct with each operator."
      />
      <PageHeader
        eyebrow="Things to do in Nepal"
        title="Activities & experiences"
        subtitle="Soar over Pokhara, raft the Trishuli, fly the Everest skyline or cook a Newar meal — each run by a named operator you book direct."
      />
      <div className="container-px py-8">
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

        <p role="status" className="my-4 text-sm font-medium text-ink-600">
          {list.length} {list.length === 1 ? 'experience' : 'experiences'}
        </p>
        {list.length === 0 ? (
          <div className="break-words rounded-2xl border border-dashed border-ink-900/15 p-6 text-center sm:p-10">
            <p className="text-[15px] font-semibold text-ink-900">No experiences matched “{query.trim()}”.</p>
            <button
              onClick={() => writeQuery('')}
              className="mt-4 rounded-full bg-ink-900 px-4 py-2 text-[13px] font-bold text-white hover:bg-brand-600"
            >
              Clear search
            </button>
          </div>
        ) : (
        <div className="grid gap-4 min-[480px]:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {list.map((act) => (
            <div
              key={act.slug}
              id={act.slug}
              className="group row-span-3 grid scroll-mt-24 grid-rows-subgrid gap-0 overflow-hidden rounded-2xl border border-ink-900/[0.06] bg-white shadow-card transition hover:-translate-y-1 hover:shadow-lift"
            >
              <div className="relative aspect-[2/1] overflow-hidden min-[480px]:aspect-[16/10]">
                <SmartImage
                  src={act.image}
                  alt={AREA_PHOTOS.has(act.image) ? `${act.location}, area view` : act.name}
                  gradient={categoryGradient('Adventure')}
                  className="h-full w-full"
                  imgClassName="absolute inset-0 transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                {AREA_PHOTOS.has(act.image) && (
                  <span className="absolute left-3 top-3 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur">
                    Area view
                  </span>
                )}
                <h2 className="absolute inset-x-4 bottom-3 font-bold leading-tight text-white sm:text-lg">
                  {act.name}
                </h2>
              </div>
              <div className="p-4 sm:p-5">
                <p className="text-sm font-bold text-ink-900">{act.operator}</p>
                <p className="mt-1 flex items-center gap-1 text-sm text-ink-500">
                  <MapPin size={12} className="shrink-0" /> {act.location}
                </p>
                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink-600 sm:line-clamp-none">{act.description}</p>
              </div>
              <div className="mx-4 border-t border-ink-900/10 py-4 sm:mx-5">
                <BookingActions kind="activity" slug={act.slug} info={act} name={`${act.name} — ${act.operator}`} />
              </div>
            </div>
          ))}
        </div>
        )}

        <p className="mt-6 text-xs leading-relaxed text-ink-500">
          Operator details are provider-published and were checked on 7 December 2026. Confirm prices, dates
          and safety arrangements directly with each operator — NepalBuddy takes no payment.
        </p>
        <div className="mt-2"><ReportError context="Activities" /></div>

        <SectionCallout
          title="List your activity on NepalBuddy"
          buttonLabel="Email us about your activity"
          href="mailto:team@codyza.com?subject=List%20my%20activity%20on%20NepalBuddy"
        >
          Offer a tour, class, safari, or adventure experience in Nepal? Email{' '}
          <a href="mailto:team@codyza.com" className="font-semibold text-brand-600 hover:underline">
            team@codyza.com
          </a>{' '}
          if you'd like your activity featured. Include the activity name, where it takes place, and how
          travellers can book.
        </SectionCallout>
      </div>
    </div>
  )
}
