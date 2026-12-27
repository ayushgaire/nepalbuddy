import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft, BedDouble, Bus, CalendarDays, ExternalLink, FileCheck2, Mountain, Navigation, Phone, Plane,
  Sparkles, Wallet,
} from 'lucide-react'
import Seo from '@/components/Seo'
import SmartImage from '@/components/SmartImage'
import Picture from '@/components/Picture'
import ReportError from '@/components/ReportError'
import WidgetBoundary from '@/components/WidgetBoundary'
import { photo, smallPhoto, categoryGradient } from '@/lib/images'
import {
  getJourney, legModes, metres, routeMapsUrl, similarJourneys, staysFor, stopMapsUrl,
  THEME_LABEL, THEME_LABEL_NE, type Journey, type JourneyStop,
} from '@/lib/journeys'
import ModeChips from '@/components/journeys/ModeChips'
import SeasonStrip from '@/components/journeys/SeasonStrip'
import JourneyTools from '@/components/journeys/JourneyTools'
import { EMERGENCY, EMERGENCY_SOURCE, routePermits } from '@/lib/journeyTools'
import PermitFeeLines from '@/components/planning/PermitFeeLines'
import TrekToolsLink from '@/components/planning/TrekToolsLink'
import { needsNoPermit, permitFeeTexts } from '@/lib/permitText'
import { TREKS } from '@/data/trekPlanning'
import NotFoundPage from '@/pages/NotFoundPage'

const JourneyMap = lazy(() => import('@/components/journeys/JourneyMap'))
const ElevationProfile = lazy(() => import('@/components/trek/ElevationProfile'))

export default function JourneyPage() {
  const { id } = useParams()
  const journey = getJourney(id)
  if (!journey) return <NotFoundPage />
  return <JourneyView key={journey.trip.id} journey={journey} />
}

function JourneyView({ journey }: { journey: Journey }) {
  const { trip, stops } = journey
  const [activeDay, setActiveDay] = useState<number | null>(null)
  const dayRefs = useRef<(HTMLElement | null)[]>([])
  const mapsUrl = routeMapsUrl(stops)
  const stays = useMemo(() => staysFor(journey), [journey])
  const similar = useMemo(() => similarJourneys(journey), [journey])
  const trekStop = stops.find((s) => s.dest.category === 'Treks' && (s.dest.route?.length ?? 0) >= 3)
  const hasFlight = journey.modes.includes('flight')
  const hasBus = journey.modes.includes('bus')
  const permits = useMemo(() => routePermits(journey), [journey])

  // Scroll-linked: whichever day is in the middle of the screen drives the map.
  useEffect(() => {
    const els = dayRefs.current.filter(Boolean) as HTMLElement[]
    if (!els.length || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting)
        if (visible.length) {
          const day = Number((visible[0].target as HTMLElement).dataset.day)
          if (!Number.isNaN(day)) setActiveDay(day)
        }
      },
      { rootMargin: '-45% 0px -45% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  const pickStop = (s: JourneyStop) => {
    setActiveDay(s.day)
    dayRefs.current[s.day]?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  return (
    <div className="bg-paper text-ink">
      <Seo
        title={trip.title}
        description={trip.summary ?? `${journey.days}-day route through ${trip.region}, mapped stop by stop.`}
        image={photo(trip.photo)}
        jsonLd={journeyLd(journey)}
      />

      {/* ── Hero ── */}
      <header className="relative isolate flex min-h-[26rem] items-end overflow-hidden bg-ink sm:min-h-[32rem]">
        <SmartImage src={photo(trip.photo)} alt={trip.title} eager className="absolute inset-0 -z-20 h-full w-full" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-black/90 via-black/40 to-black/20" />
        <div className="container-px w-full pb-10 pt-24 text-white sm:pb-14">
          <Link to="/journeys" className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-white/85 hover:text-white">
            <ArrowLeft size={16} /> All journeys
          </Link>
          <p className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] font-semibold text-brass-300 [text-shadow:0_1px_8px_rgba(0,0,0,.7)]">
            <span>{THEME_LABEL[journey.theme]}</span>
            <span lang="ne" className="font-deva text-[15px] font-semibold text-white/90">{THEME_LABEL_NE[journey.theme]}</span>
          </p>
          <h1 className="h-luxe max-w-3xl text-[40px] leading-[1.02] sm:text-6xl">{trip.title}</h1>
          <dl className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/90">
            <div className="flex items-center gap-1.5"><CalendarDays size={16} aria-hidden /><dt className="sr-only">Length</dt><dd>{journey.days} days</dd></div>
            <div className="flex items-center gap-1.5"><Navigation size={16} aria-hidden /><dt className="sr-only">Stops</dt><dd>{stops.length} {stops.length === 1 ? 'stop' : 'stops'} · {trip.region}</dd></div>
            {journey.topAltitude && (
              <div className="flex items-center gap-1.5"><Mountain size={16} aria-hidden /><dt className="sr-only">Highest point</dt><dd>Up to {journey.topAltitude.toLocaleString('en')} m</dd></div>
            )}
          </dl>
          <div className="mt-4"><ModeChips modes={journey.modes} tone="dark" /></div>
          {trip.bestSeason && (
            <div className="mt-5 max-w-md"><SeasonStrip bestSeason={trip.bestSeason} tone="dark" /></div>
          )}
        </div>
      </header>
      <div className="dhaka-band" aria-hidden />

      {/* ── Quick actions ── */}
      <div className="no-print container-px flex flex-wrap items-center gap-2.5 py-5">
        <Link to={`/plan?starter=${trip.id}`} className="btn-primary">
          <Sparkles size={16} /> Make it my trip
        </Link>
        {mapsUrl && (
          <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="btn-outline">
            <Navigation size={16} /> Route in Google Maps
          </a>
        )}
        <JourneyTools journey={journey} />
      </div>

      {/* ── Map + days ── */}
      <div className="container-px grid grid-cols-1 gap-6 pb-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-10">
        {/* Map first on phones (sticky so it follows the days), right column on desktop */}
        <div className="sticky top-16 z-10 -mx-5 sm:-mx-6 lg:order-2 lg:mx-0 lg:top-24 lg:self-start">
          <WidgetBoundary
            label="The map"
            link={mapsUrl ? { href: mapsUrl, text: 'Route in Google Maps' } : undefined}
            className="h-56 sm:h-72 lg:h-[calc(100svh-8rem)] lg:rounded-token-xl"
          >
            <Suspense fallback={<div className="h-56 bg-canvas sm:h-72 lg:h-[calc(100svh-8rem)] lg:rounded-token-xl" />}>
              <JourneyMap
                stops={stops}
                activeDay={activeDay}
                onPick={pickStop}
                className="h-56 border-y border-line shadow-card sm:h-72 lg:h-[calc(100svh-8rem)] lg:rounded-token-xl lg:border"
              />
            </Suspense>
          </WidgetBoundary>
        </div>

        {/* Day table, like kimkim's brief itinerary: day, highlight, overnight.
            How you get there opens on tap, so the page stays short. */}
        <ol className="space-y-2.5 lg:order-1" aria-label="Day by day">
          <li aria-hidden className="hidden grid-cols-[4.5rem_minmax(0,1fr)_minmax(0,11rem)] gap-3 px-4 text-[11px] font-bold uppercase tracking-[0.14em] text-faint sm:grid">
            <span>Day</span><span>Highlight</span><span>Overnight</span>
          </li>
          {trip.days.map((day, i) => {
            const dayStops = stops.filter((s) => s.day === i)
            const modes = legModes(day.transfer)
            const active = activeDay === i
            return (
              <li
                key={i}
                ref={(el) => { dayRefs.current[i] = el }}
                data-day={i}
                className={`scroll-mt-80 rounded-token-xl border bg-surface p-3 transition sm:p-4 lg:scroll-mt-28 ${
                  active ? 'border-brand-300 shadow-card' : 'border-line'
                }`}
              >
                <button type="button" onClick={() => setActiveDay(i)} className="grid w-full grid-cols-[3.5rem_minmax(0,1fr)] gap-x-3 gap-y-1 text-left sm:grid-cols-[4.5rem_minmax(0,1fr)_minmax(0,11rem)] sm:items-center">
                  <span className="h-luxe text-[18px] text-brand-600">Day {i + 1}</span>
                  <h2 className="text-[15px] font-bold leading-snug text-ink-900">{day.title}</h2>
                  <span className="col-start-2 inline-flex items-center gap-1 text-[12px] font-semibold text-muted sm:col-start-3">
                    {day.base ? <><BedDouble size={13} aria-hidden /> {day.base}</> : <span className="text-faint">On the move</span>}
                  </span>
                </button>
                {dayStops.length > 0 && (
                  <ul className="mt-2.5 space-y-2">
                    {dayStops.map((s) => (
                      <StopRow key={s.slug} stop={s} />
                    ))}
                  </ul>
                )}
                {(modes.length > 0 || day.transfer) && (
                  <details className="group mt-2">
                    <summary className="flex min-h-9 cursor-pointer list-none items-center gap-2 text-[12px] font-bold text-ink-700 [&::-webkit-details-marker]:hidden">
                      <ModeChips modes={modes} />
                      <span className="text-brand-600 group-open:hidden">How you get there</span>
                      <span className="hidden text-brand-600 group-open:inline">Hide</span>
                    </summary>
                    {day.transfer && <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{day.transfer}</p>}
                  </details>
                )}
              </li>
            )
          })}
        </ol>
      </div>

      {/* ── Trail profile for treks ── */}
      {trekStop && (
        <section className="container-px pb-10" aria-labelledby="profile-h">
          <h2 id="profile-h" className="h-luxe mb-3 text-[26px] text-ink-900">How high it climbs</h2>
          <WidgetBoundary label="The altitude chart" className="h-48 rounded-token-xl">
            <Suspense fallback={<div className="h-48 rounded-token-xl bg-canvas" />}>
              <ElevationProfile route={trekStop.dest.route!} name={trekStop.dest.name} />
            </Suspense>
          </WidgetBoundary>
        </section>
      )}

      {/* ── Good to know (the route's own notes, kept short) ── */}
      {(trip.bestSeason || trip.costNote || trip.arrangeYourself?.length) && (
        <section className="container-px pb-10" aria-label="Good to know">
          <div className="grid gap-3 sm:grid-cols-3">
            {trip.bestSeason && <Fact icon={CalendarDays} label="Best time" text={trip.bestSeason} />}
            {trip.costNote && <Fact icon={Wallet} label="Cost" text={trip.costNote} />}
            {trip.arrangeYourself?.length ? (
              <Fact icon={Sparkles} label="You book" text={trip.arrangeYourself.join(' · ')} />
            ) : null}
          </div>
        </section>
      )}

      {/* ── Before you go: permits on the route + who to call ── */}
      <section className="container-px pb-10" aria-labelledby="ready-h">
        <h2 id="ready-h" className="h-luxe mb-4 text-[26px] text-ink-900">Before you go</h2>
        <TrekToolsLink slug={TREKS.find((t) => t.journey === trip.id)?.slug ?? ''} className="mb-3" />
        <div className="grid gap-3 lg:grid-cols-[1.4fr_1fr]">
          <div className="rounded-token-xl border border-line bg-surface p-4 sm:p-5">
            <p className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.12em] text-faint">
              <FileCheck2 size={15} className="text-brand-600" aria-hidden /> Permits on this route
            </p>
            {permits.length ? (
              <ul className="mt-3 divide-y divide-line">
                {permits.map((p) => (
                  <li key={p.name} className="py-2.5">
                    <p className="text-[14px] font-semibold text-ink-900">{p.name}</p>
                    {!needsNoPermit(p.name) && <PermitFeeLines fees={permitFeeTexts(p.fees)} className="mt-1" />}
                    <p className="mt-0.5 text-[12px] text-faint">For {p.where.join(', ')}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-[14px] text-muted">No trekking permit on this route. Site entry fees may still apply.</p>
            )}
            <Link to="/permits" className="mt-3 inline-flex text-[13px] font-bold text-brand-600 hover:text-brand-700">How to get permits</Link>
          </div>
          <div className="rounded-token-xl bg-ink-900 p-4 text-white sm:p-5">
            <p className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.12em] text-white/60">
              <Phone size={15} aria-hidden /> If something goes wrong
            </p>
            <ul className="mt-3 grid grid-cols-3 gap-2">
              {EMERGENCY.map((e) => (
                <li key={e.number}>
                  <a href={`tel:${e.number}`} className="block rounded-xl bg-white/10 p-3 text-center transition hover:bg-white/20">
                    <span className="block text-[22px] font-bold tabular-nums leading-none">{e.number}</span>
                    <span className="mt-1 block text-[11px] text-white/70">{e.label}</span>
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-[11px] text-white/50">
              Tourist Police speak English. Source:{' '}
              <a href={EMERGENCY_SOURCE} target="_blank" rel="noopener noreferrer" className="underline hover:text-white">UK travel advice</a>.
            </p>
          </div>
        </div>
      </section>

      {/* ── Flights and buses: booked with the operator, listed once on /getting-around ── */}
      {(hasFlight || hasBus) && (
        <section className="container-px pb-10" aria-labelledby="book-h">
          <div className="flex flex-col gap-3 rounded-token-xl border border-line bg-surface p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <div>
              <h2 id="book-h" className="text-[18px] font-bold text-ink-900">Flights and buses on this route</h2>
              <p className="mt-0.5 text-[13px] text-muted">You book with the airline or bus company. NepalBuddy takes no payment.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {hasFlight && <Link to="/getting-around#airlines" className="btn-outline"><Plane size={16} /> Airlines</Link>}
              {hasBus && <Link to="/getting-around#buses" className="btn-outline"><Bus size={16} /> Bus tickets</Link>}
              <Link to="/getting-around" className="btn-ghost">Compare times</Link>
            </div>
          </div>
        </section>
      )}

      {/* ── Stays on the way ── */}
      {stays.length > 0 && (
        <section className="container-px pb-10" aria-labelledby="stay-h">
          <div className="mb-4 flex items-end justify-between gap-4">
            <h2 id="stay-h" className="h-luxe text-[26px] text-ink-900">Stay on the way</h2>
            <Link to="/hotels" className="text-sm font-bold text-brand-600 hover:text-brand-700">All stays</Link>
          </div>
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {stays.map((h) => (
              <li key={h.slug} className="min-w-0">
                <Link to={`/hotels#${h.slug}`} className="group flex items-center gap-3 rounded-token-xl border border-line bg-surface p-3 transition hover:border-brand-300">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-500/10 text-brand-600">
                    <BedDouble size={18} aria-hidden />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[14px] font-bold leading-tight text-ink-900">{h.name}</span>
                    <span className="block truncate text-[12px] text-faint">{h.location} · {h.category}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* ── More like this ── */}
      {similar.length > 0 && (
        <section className="container-px pb-12" aria-labelledby="more-h">
          <h2 id="more-h" className="h-luxe mb-4 text-[26px] text-ink-900">More journeys like this</h2>
          <ul className="grid gap-4 sm:grid-cols-3">
            {similar.map((j) => (
              <li key={j.trip.id}>
                <Link to={`/journeys/${j.trip.id}`} className="group block">
                  <div className="overflow-hidden rounded-token-xl">
                    <Picture src={photo(j.trip.photo)} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover transition duration-500 group-hover:scale-105" />
                  </div>
                  <p className="mt-2 font-bold text-ink-900 group-hover:text-brand-700">{j.trip.title}</p>
                  <p className="text-[13px] text-faint">{j.days} days · {THEME_LABEL[j.theme]}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="container-px pb-12">
        <ReportError context={`Journey: ${trip.title}`} />
      </div>
    </div>
  )
}

function StopRow({ stop }: { stop: JourneyStop }) {
  const d = stop.dest
  const alt = metres(d.maxAltitude)
  const pin = stopMapsUrl(stop)
  return (
    <li className="flex items-center gap-3 rounded-token bg-canvas p-2">
      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-ink text-[12px] font-bold text-white">{stop.n}</span>
      <Picture src={smallPhoto(d.slug, 160, 120)} alt="" loading="lazy" className="h-12 w-16 shrink-0 rounded-md object-cover" />
      <div className="min-w-0 flex-1">
        <Link to={`/destinations/${d.slug}`} className="line-clamp-2 block text-[14px] font-bold leading-tight text-ink-900 hover:text-brand-700">
          {d.shortName ?? d.name}
        </Link>
        <p className="truncate text-[12px] text-faint">
          {d.category}
          {alt ? ` · ${alt.toLocaleString('en')} m` : ''}
        </p>
      </div>
      {pin && (
        <a
          href={pin}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open ${d.shortName ?? d.name} in Google Maps`}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-ink-600 hover:bg-white hover:text-brand-600"
        >
          <Navigation size={16} />
        </a>
      )}
    </li>
  )
}

function Fact({ icon: Icon, label, text }: { icon: typeof Plane; label: string; text: string }) {
  return (
    <div className="rounded-token-xl border border-line bg-surface p-4">
      <p className="flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.12em] text-brass-700">
        <Icon size={14} aria-hidden /> {label}
      </p>
      <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{text}</p>
    </div>
  )
}

/* Structured data for search engines: the route as a TouristTrip whose
   itinerary lists each stop with its map point. Facts only from our own data. */
function journeyLd(j: Journey) {
  const site = 'https://nepalbuddy.com'
  return {
    '@context': 'https://schema.org',
    '@type': 'TouristTrip',
    name: j.trip.title,
    description: j.trip.summary ?? `${j.days}-day route through ${j.trip.region}.`,
    url: `${site}/journeys/${j.trip.id}`,
    image: `${site}${photo(j.trip.photo)}`,
    touristType: THEME_LABEL[j.theme],
    itinerary: {
      '@type': 'ItemList',
      numberOfItems: j.stops.length,
      itemListElement: j.stops.map((s, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        item: {
          '@type': 'TouristAttraction',
          name: s.dest.name,
          url: `${site}/destinations/${s.slug}`,
          ...(s.lat != null && s.lng != null ? { geo: { '@type': 'GeoCoordinates', latitude: s.lat, longitude: s.lng } } : {}),
        },
      })),
    },
  }
}
