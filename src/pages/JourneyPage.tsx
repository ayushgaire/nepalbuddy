import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft, BedDouble, Bus, CalendarDays, ExternalLink, Mountain, Navigation, Plane, Share2,
  Sparkles, Wallet,
} from 'lucide-react'
import Seo from '@/components/Seo'
import SmartImage from '@/components/SmartImage'
import ReportError from '@/components/ReportError'
import { photo, categoryGradient } from '@/lib/images'
import {
  getJourney, legModes, metres, routeMapsUrl, similarJourneys, staysFor, stopMapsUrl,
  THEME_LABEL, THEME_LABEL_NE, type Journey, type JourneyStop,
} from '@/lib/journeys'
import ModeChips from '@/components/journeys/ModeChips'
import SeasonStrip from '@/components/journeys/SeasonStrip'
import { AIRLINES, BUSES, TRANSPORT_CHECKED, TRANSPORT_SOURCE } from '@/data/transport'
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
  const [copied, setCopied] = useState(false)
  const dayRefs = useRef<(HTMLElement | null)[]>([])
  const mapsUrl = routeMapsUrl(stops)
  const stays = useMemo(() => staysFor(journey), [journey])
  const similar = useMemo(() => similarJourneys(journey), [journey])
  const trekStop = stops.find((s) => s.dest.category === 'Treks' && (s.dest.route?.length ?? 0) >= 3)
  const hasFlight = journey.modes.includes('flight')
  const hasBus = journey.modes.includes('bus')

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

  const share = async () => {
    const url = window.location.href
    try {
      if (navigator.share) {
        await navigator.share({ title: `${trip.title} · NepalBuddy`, url })
        return
      }
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      /* user closed the share sheet */
    }
  }

  return (
    <div className="bg-paper text-ink">
      <Seo
        title={trip.title}
        description={trip.summary ?? `${journey.days}-day route through ${trip.region}, mapped stop by stop.`}
        image={photo(trip.photo)}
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
      <div className="container-px flex flex-wrap items-center gap-2.5 py-5">
        <Link to={`/plan?starter=${trip.id}`} className="btn-primary">
          <Sparkles size={16} /> Make it my trip
        </Link>
        {mapsUrl && (
          <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="btn-outline">
            <Navigation size={16} /> Route in Google Maps
          </a>
        )}
        <button type="button" onClick={share} className="btn-ghost" aria-live="polite">
          <Share2 size={16} /> {copied ? 'Link copied' : 'Share'}
        </button>
      </div>

      {/* ── Map + days ── */}
      <div className="container-px grid grid-cols-1 gap-6 pb-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-10">
        {/* Map first on phones (sticky so it follows the days), right column on desktop */}
        <div className="sticky top-16 z-10 -mx-5 sm:-mx-6 lg:order-2 lg:mx-0 lg:top-24 lg:self-start">
          <Suspense fallback={<div className="h-56 bg-canvas sm:h-72 lg:h-[calc(100svh-8rem)] lg:rounded-token-xl" />}>
            <JourneyMap
              stops={stops}
              activeDay={activeDay}
              onPick={pickStop}
              className="h-56 border-y border-line shadow-card sm:h-72 lg:h-[calc(100svh-8rem)] lg:rounded-token-xl lg:border"
            />
          </Suspense>
        </div>

        <ol className="space-y-4 lg:order-1" aria-label="Day by day">
          {trip.days.map((day, i) => {
            const dayStops = stops.filter((s) => s.day === i)
            const modes = legModes(day.transfer)
            const active = activeDay === i
            return (
              <li
                key={i}
                ref={(el) => { dayRefs.current[i] = el }}
                data-day={i}
                className={`scroll-mt-80 rounded-token-xl border bg-surface p-4 transition sm:p-5 lg:scroll-mt-28 ${
                  active ? 'border-brand-300 shadow-card' : 'border-line'
                }`}
              >
                <button type="button" onClick={() => setActiveDay(i)} className="w-full text-left">
                  <h2 className="text-[17px] font-bold leading-snug text-ink-900">
                    <span className="h-luxe mr-1.5 text-[19px] text-brand-600">Day {i + 1}</span>
                    {day.title}
                  </h2>
                </button>
                {(modes.length > 0 || day.base) && (
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <ModeChips modes={modes} />
                    {day.base && (
                      <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-faint">
                        <BedDouble size={13} aria-hidden /> {day.base}
                      </span>
                    )}
                  </div>
                )}
                {day.transfer && <p className="mt-2 text-[13px] leading-relaxed text-muted">{day.transfer}</p>}
                {dayStops.length > 0 && (
                  <ul className="mt-3 space-y-2">
                    {dayStops.map((s) => (
                      <StopRow key={s.slug} stop={s} />
                    ))}
                  </ul>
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
          <Suspense fallback={<div className="h-48 rounded-token-xl bg-canvas" />}>
            <ElevationProfile route={trekStop.dest.route!} name={trekStop.dest.name} />
          </Suspense>
        </section>
      )}

      {/* ── Good to know (the route's own notes, kept short) ── */}
      {(trip.bestSeason || trip.costNote || trip.arrangeYourself?.length) && (
        <section className="container-px pb-10" aria-label="Good to know">
          <div className="grid gap-3 sm:grid-cols-3">
            {trip.bestSeason && <Fact icon={CalendarDays} label="Best time" text={trip.bestSeason} />}
            {trip.costNote && <Fact icon={Wallet} label="Rough cost" text={trip.costNote} />}
            {trip.arrangeYourself?.length ? (
              <Fact icon={Sparkles} label="You book" text={trip.arrangeYourself.join(' · ')} />
            ) : null}
          </div>
        </section>
      )}

      {/* ── Book the legs yourself ── */}
      {(hasFlight || hasBus) && (
        <section className="container-px pb-10" aria-labelledby="book-h">
          <h2 id="book-h" className="h-luxe text-[26px] text-ink-900">Book the legs</h2>
          <p className="mt-1 text-[13px] text-faint">Straight to the operator. NepalBuddy takes no payment or commission.</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {hasFlight && <Outlets icon={Plane} title="Domestic flights" items={AIRLINES} />}
            {hasBus && <Outlets icon={Bus} title="Buses" items={BUSES} />}
          </div>
          <p className="mt-3 text-[12px] text-faint">
            Airlines from the{' '}
            <a href={TRANSPORT_SOURCE.url} target="_blank" rel="noopener noreferrer" className="underline hover:text-ink">
              {TRANSPORT_SOURCE.label}
            </a>{' '}
            list, checked {TRANSPORT_CHECKED}. Fares and schedules live on each operator’s site.
          </p>
        </section>
      )}

      {/* ── Stays on the way ── */}
      {stays.length > 0 && (
        <section className="container-px pb-10" aria-labelledby="stay-h">
          <div className="mb-4 flex items-end justify-between gap-4">
            <h2 id="stay-h" className="h-luxe text-[26px] text-ink-900">Stay on the way</h2>
            <Link to="/hotels" className="text-sm font-bold text-brand-600 hover:text-brand-700">All stays</Link>
          </div>
          <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {stays.map((h) => (
              <li key={h.slug}>
                <Link to={`/hotels#${h.slug}`} className="group block overflow-hidden rounded-token-xl border border-line bg-surface">
                  <SmartImage src={h.image} alt={h.name} gradient={categoryGradient('Heritage & Cities')} className="aspect-[4/3] w-full" imgClassName="transition duration-500 group-hover:scale-105" />
                  <div className="p-3">
                    <p className="text-[14px] font-bold sm:text-[15px] leading-tight text-ink-900">{h.name}</p>
                    <p className="mt-0.5 text-[12px] text-faint">{h.location} · {h.category}</p>
                  </div>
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
                    <img src={photo(j.trip.photo)} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover transition duration-500 group-hover:scale-105" />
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
      <img src={photo(d.slug, 160, 120)} alt="" loading="lazy" className="h-12 w-16 shrink-0 rounded-md object-cover" />
      <div className="min-w-0 flex-1">
        <Link to={`/destinations/${d.slug}`} className="block truncate text-[14px] font-bold text-ink-900 hover:text-brand-700">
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

function Outlets({ icon: Icon, title, items }: { icon: typeof Plane; title: string; items: { name: string; url: string; note: string }[] }) {
  return (
    <div className="rounded-token-xl border border-line bg-surface p-4">
      <p className="flex items-center gap-2 text-[15px] font-bold text-ink-900">
        <Icon size={17} className="text-brand-600" aria-hidden /> {title}
      </p>
      <ul className="mt-2 divide-y divide-line">
        {items.map((o) => (
          <li key={o.name}>
            <a href={o.url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between gap-3 py-2.5 hover:text-brand-700">
              <span>
                <span className="block text-[14px] font-semibold">{o.name}</span>
                <span className="block text-[12px] text-faint">{o.note}</span>
              </span>
              <ExternalLink size={15} className="shrink-0 text-faint" aria-hidden />
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}

