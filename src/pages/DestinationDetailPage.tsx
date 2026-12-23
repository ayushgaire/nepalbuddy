import { useMemo, useState, type KeyboardEvent } from 'react'
import { Link, Navigate, useParams, useNavigate, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft,
  Share2,
  Clock,
  Mountain,
  Calendar,
  MapPin,
  Check,
  Info,
  CloudSun,
  FileText,
  Globe,
  ShieldCheck,
  Wind,
  Droplets,
  ArrowUpRight,
  ChevronRight,
} from 'lucide-react'
import { destinations, getDestination, nearby, RETIRED_PLACES } from '@/data/destinations'
import { agencies, AGENCY_DIRECTORIES } from '@/data/agencies'
import { categoryGradient, localImage } from '@/lib/images'
import { formatPriceRange } from '@/lib/utils'
import { fetchPointWeather, weatherLabel } from '@/lib/live'
import { useAsync } from '@/hooks/useAsync'
import SmartImage from '@/components/SmartImage'
import WishlistButton from '@/components/WishlistButton'
import DestinationCard from '@/components/DestinationCard'
import BookingModal from '@/components/BookingModal'
import NepalMap from '@/components/map/NepalMap'
import Reveal from '@/components/Reveal'
import ElevationProfile from '@/components/trek/ElevationProfile'
import WeatherIcon from '@/components/WeatherIcon'
import Seo from '@/components/Seo'
import JourneyCard from '@/components/journeys/JourneyCard'
import { agenciesFor, journeys, listingsNear } from '@/lib/journeys'
import ReportError from '@/components/ReportError'

const TABS = ['Overview', 'Route & elevation', 'Agencies', 'Weather & map', 'Permits & costs', 'Good to know'] as const
type Tab = (typeof TABS)[number]

// Not every place is a multi-day trek, so only show the route and trekking-agency
// tabs where they actually apply (or where real route data exists).
const ROUTE_CATEGORIES = new Set(['Treks', 'Day Hikes'])
const AGENCY_CATEGORIES = new Set(['Treks'])

// URL slug per tab so the active tab is shareable and deep-linkable via ?tab=.
const TAB_SLUGS: Record<Tab, string> = {
  Overview: 'overview',
  'Route & elevation': 'route',
  Agencies: 'agencies',
  'Weather & map': 'weather',
  'Permits & costs': 'permits',
  'Good to know': 'good-to-know',
}
const tabElementId = (t: Tab) => `tab-${TAB_SLUGS[t]}`
const TAB_PANEL_ID = 'destination-tabpanel'

/* Old addresses of retired places open the activity that replaced them. */
export default function DestinationDetailPage() {
  const { slug } = useParams()
  const moved = slug ? RETIRED_PLACES[slug] : undefined
  if (moved) return <Navigate to={moved} replace />
  return <DestinationDetail key={slug} />
}

function DestinationDetail() {
  const { slug } = useParams()
  const dest = slug ? getDestination(slug) : undefined
  const [searchParams, setSearchParams] = useSearchParams()
  const [booking, setBooking] = useState(false)
  const [copied, setCopied] = useState(false)

  const related = useMemo(() => {
    if (!dest) return []
    return destinations.filter((d) => d.slug !== dest.slug && d.category === dest.category).slice(0, 3)
  }, [dest])

  if (!dest) {
    return (
      <div className="container-px flex min-h-[70vh] flex-col items-center justify-center pt-16 text-center">
        <h1 className="text-2xl font-bold text-ink-900">Destination not found</h1>
        <p className="mt-2 text-ink-500">We couldn't find that one. Try exploring the full list.</p>
        <Link to="/explore" className="btn-primary mt-6">
          Back to Explore
        </Link>
      </div>
    )
  }

  const price = formatPriceRange(dest.costPerDayMin, dest.costPerDayMax)

  const visibleTabs = TABS.filter((t) => {
    if (t === 'Route & elevation') return ROUTE_CATEGORIES.has(dest.category) || (dest.route?.length ?? 0) > 0
    if (t === 'Agencies') return AGENCY_CATEGORIES.has(dest.category)
    return true
  })
  const tabParam = searchParams.get('tab')
  const requestedTab = (Object.keys(TAB_SLUGS) as Tab[]).find((t) => TAB_SLUGS[t] === tabParam)
  const activeTab: Tab = requestedTab && visibleTabs.includes(requestedTab) ? requestedTab : 'Overview'

  const selectTab = (t: Tab) => {
    const next = new URLSearchParams(searchParams)
    if (t === 'Overview') next.delete('tab')
    else next.set('tab', TAB_SLUGS[t])
    setSearchParams(next, { replace: true })
  }

  // Arrow/Home/End move between tabs (WAI-ARIA tabs pattern with roving tabindex).
  const onTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const last = visibleTabs.length - 1
    let next = index
    if (e.key === 'ArrowRight') next = index === last ? 0 : index + 1
    else if (e.key === 'ArrowLeft') next = index === 0 ? last : index - 1
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = last
    else return
    e.preventDefault()
    const target = visibleTabs[next]
    selectTab(target)
    document.getElementById(tabElementId(target))?.focus()
  }

  // Native share where available, clipboard with a short "copied" toast otherwise.
  const share = async () => {
    const url = window.location.href
    if (navigator.share) {
      try {
        await navigator.share({ title: dest.name, url })
        return
      } catch {
        return // user dismissed the sheet
      }
    }
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // clipboard unavailable — nothing more we can do silently
    }
  }

  const SITE = 'https://nepalbuddy.com'
  const destPath = `/destinations/${dest.slug}`
  const ogImage = localImage(dest.slug) ?? '/images/everest.jpg'
  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'TouristAttraction',
      name: dest.name,
      description: dest.summary,
      url: `${SITE}${destPath}`,
      image: `${SITE}${ogImage}`,
      address: { '@type': 'PostalAddress', addressRegion: dest.region, addressCountry: 'NP' },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
        { '@type': 'ListItem', position: 2, name: 'Explore', item: `${SITE}/explore` },
        { '@type': 'ListItem', position: 3, name: dest.name, item: `${SITE}${destPath}` },
      ],
    },
  ]

  return (
    <div className="pt-16">
      <Seo
        title={dest.name}
        description={dest.summary}
        path={destPath}
        image={ogImage}
        imageAlt={dest.name}
        type="article"
        jsonLd={structuredData}
      />
      {/* Hero */}
      <section className="relative flex min-h-[70vh] w-full overflow-hidden bg-ink-950">
        <SmartImage
          src={dest.image}
          alt={dest.name}
          gradient={categoryGradient(dest.category)}
          className="absolute inset-0 h-full w-full"
          imgClassName="motion-safe:animate-ken-burns"
          eager
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/40" />
        <div className="container-px relative flex w-full flex-col justify-end pb-10 pt-24">
          <div className="flex items-center justify-between">
            <Link
              to="/explore"
              className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-sm font-medium text-white backdrop-blur hover:bg-white/20"
            >
              <ArrowLeft size={16} /> Explore
            </Link>
            <div className="relative flex gap-2">
              <WishlistButton slug={dest.slug} className="h-10 w-10" />
              <button
                onClick={share}
                aria-label="Share"
                className="grid h-10 w-10 place-items-center rounded-full bg-white/90 text-ink-700 shadow-sm backdrop-blur hover:bg-white"
              >
                <Share2 size={17} />
              </button>
              {copied && (
                <span
                  role="status"
                  className="absolute right-0 top-12 whitespace-nowrap rounded-full bg-ink-950/90 px-3 py-1.5 text-xs font-semibold text-white shadow-lift"
                >
                  Link copied
                </span>
              )}
            </div>
          </div>

          <div className="mt-auto max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-brand-500 px-3 py-1 text-xs font-bold uppercase tracking-wide text-white">
                {dest.category}
              </span>
              {dest.difficulty && (
                <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
                  {dest.difficulty}
                </span>
              )}
              {dest.gem && (
                <span className="rounded-full bg-emerald-500/90 px-3 py-1 text-xs font-semibold text-white">
                  Hidden gem
                </span>
              )}
            </div>
            <h1 className="h-luxe mt-4 text-5xl leading-[1.03] text-white sm:text-6xl">{dest.name}</h1>
            <p className="mt-2 flex items-center gap-1.5 text-white/80">
              <MapPin size={16} /> {dest.region}
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(dest.name + ', Nepal')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-ink-800 backdrop-blur transition hover:bg-white"
              >
                <MapPin size={13} /> View on Google Maps · photos & reviews <ArrowUpRight size={13} />
              </a>
              {dest.officialUrl && (
                <a
                  href={dest.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-semibold text-white ring-1 ring-white/30 backdrop-blur transition hover:bg-white/25"
                >
                  <Info size={13} /> {dest.officialLabel ?? 'Learn more'} <ArrowUpRight size={13} />
                </a>
              )}
            </div>

            <div className="mt-6 grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
              <Stat label="Duration" value={dest.durationDays ?? '—'} icon={Clock} />
              <Stat label="Max altitude" value={dest.maxAltitude ?? '—'} icon={Mountain} />
              <Stat label="Best season" value={dest.bestSeason ?? '—'} icon={Calendar} />
              <Stat label="From" value={dest.startPoint ?? dest.region} icon={MapPin} />
            </div>
          </div>
        </div>
      </section>

      {/* Tabs + content */}
      <div className="sticky top-16 z-30 border-b border-ink-900/[0.07] bg-canvas/90 backdrop-blur">
        <div
          role="tablist"
          aria-label={`${dest.name} details`}
          className="container-px flex gap-1 overflow-x-auto no-scrollbar"
        >
          {visibleTabs.map((t, i) => (
            <button
              key={t}
              id={tabElementId(t)}
              type="button"
              role="tab"
              aria-selected={activeTab === t}
              aria-controls={TAB_PANEL_ID}
              tabIndex={activeTab === t ? 0 : -1}
              onClick={() => selectTab(t)}
              onKeyDown={(e) => onTabKeyDown(e, i)}
              className={`shrink-0 border-b-2 px-4 py-4 text-sm font-semibold transition ${
                activeTab === t
                  ? 'border-brand-500 text-brand-600'
                  : 'border-transparent text-ink-500 hover:text-ink-800'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="container-px grid gap-10 py-10 lg:grid-cols-[1fr_340px]">
        <div id={TAB_PANEL_ID} role="tabpanel" aria-labelledby={tabElementId(activeTab)} className="min-w-0">
          {activeTab === 'Overview' && <OverviewTab dest={dest} />}
          {activeTab === 'Route & elevation' && <RouteTab dest={dest} />}
          {activeTab === 'Agencies' && <AgenciesTab dest={dest} />}
          {activeTab === 'Weather & map' && <WeatherTab dest={dest} />}
          {activeTab === 'Permits & costs' && <PermitsTab dest={dest} />}
          {activeTab === 'Good to know' && <GoodToKnowTab dest={dest} />}
          <div className="mt-8 border-t border-ink-900/[0.06] pt-5">
            <ReportError context={dest.name} />
          </div>
        </div>

        {/* Booking sidebar */}
        <aside className="lg:sticky lg:top-32 lg:self-start">
          <div className="card p-6">
            <p className="text-2xl font-extrabold text-ink-900">{price ?? 'Price on request'}</p>
            <p className="text-sm text-ink-500">
              {price ? 'estimated per person, per day' : 'Ask a local operator for a quote'}
            </p>
            <button onClick={() => setBooking(true)} className="btn-primary mt-5 w-full py-3">
              Request booking
            </button>
            <Link to={`/plan?add=${dest.slug}`} className="btn-outline mt-3 w-full py-3">
              Add to my trip plan
            </Link>
            <Link to={`/readiness?dest=${dest.slug}`} className="btn-outline mt-3 w-full py-3">
              Check trip readiness
            </Link>
            <div className="mt-5 flex items-center gap-2 border-t border-ink-900/5 pt-5 text-xs text-ink-500">
              <ShieldCheck size={15} className="text-emerald-600" />
              No payment now — book directly with a licensed local operator.
            </div>
          </div>
        </aside>
      </div>

      {/* Journeys that stop here — the ready-made routes on a map */}
      <JourneysHere slug={dest.slug} />

      {/* Stays and things to do in the same area */}
      <NearHere dest={dest} />

      {/* Related */}
      {related.length > 0 && (
        <section className="container-px py-10">
          <div className="brass-rule mb-8" aria-hidden />
          <p className="eyebrow-luxe mb-2">More to explore</p>
          <h2 className="h-luxe mb-6 text-[26px] leading-tight text-ink-900 sm:text-[30px]">You might also like</h2>
          <Reveal className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
            {related.map((d) => (
              <DestinationCard key={d.slug} dest={d} />
            ))}
          </Reveal>
        </section>
      )}

      {booking && (
        <BookingModal
          subject={{ kind: 'destination', slug: dest.slug, label: dest.name }}
          onClose={() => setBooking(false)}
        />
      )}
    </div>
  )
}

function Stat({ label, value, icon: Icon }: { label: string; value: string; icon: typeof Clock }) {
  return (
    <div className="rounded-xl bg-white/10 px-3 py-2.5 backdrop-blur">
      <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-white/60">
        <Icon size={12} /> {label}
      </p>
      <p className="mt-0.5 text-sm font-bold text-white">{value}</p>
    </div>
  )
}

function Placeholder({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-6 flex items-start gap-2 rounded-xl border border-dashed border-amber-300 bg-amber-50 p-4 text-sm text-amber-800">
      <Info size={16} className="mt-0.5 shrink-0" />
      <p>{children}</p>
    </div>
  )
}

function OverviewTab({ dest }: { dest: ReturnType<typeof getDestination> }) {
  if (!dest) return null
  return (
    <div className="animate-fade-up">
      <h2 className="h-luxe text-[22px] text-ink-900">About {dest.name}</h2>
      <p className="mt-3 text-[15px] leading-relaxed text-ink-600">{dest.about ?? dest.summary}</p>
      {dest.highlights && dest.highlights.length > 0 && (
        <>
          <h3 className="mt-8 text-lg font-bold text-ink-900">Highlights</h3>
          <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
            {dest.highlights.map((h) => (
              <li key={h} className="flex items-start gap-2.5 text-[14px] text-ink-700">
                <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-500/10 text-brand-600">
                  <Check size={13} />
                </span>
                {h}
              </li>
            ))}
          </ul>
        </>
      )}
      {dest.contentStatus === 'needs-detail' && (
        <Placeholder>
          This guide is still being expanded. Core facts (region, season, difficulty) are accurate; the full
          day-by-day narrative and operator-verified details are on the way.
        </Placeholder>
      )}
    </div>
  )
}

function RouteTab({ dest }: { dest: ReturnType<typeof getDestination> }) {
  if (!dest) return null
  if (!dest.route || dest.route.length === 0) {
    return (
      <div className="animate-fade-up">
        <h2 className="h-luxe text-[22px] text-ink-900">Route & stops</h2>
        <Placeholder>
          A detailed day-by-day itinerary for {dest.name} hasn't been published yet. Typical duration is{' '}
          <strong>{dest.durationDays ?? 'varies'}</strong>, starting from{' '}
          <strong>{dest.startPoint ?? dest.region}</strong>.
        </Placeholder>
      </div>
    )
  }
  return (
    <div className="animate-fade-up space-y-10">
      {dest.route.some((s) => s.altitude) && (
        <ElevationProfile route={dest.route} name={dest.name} />
      )}
      <div>
      <h2 className="h-luxe text-[22px] text-ink-900">Day-by-day route</h2>
      <ol className="mt-6 space-y-0">
        {dest.route.map((stop, i) => (
          <li key={i} className="relative flex gap-4 pb-6 last:pb-0">
            <div className="flex flex-col items-center">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-500 text-xs font-bold text-white">
                {i + 1}
              </span>
              {i < dest.route!.length - 1 && <span className="mt-1 w-px flex-1 bg-ink-900/10" />}
            </div>
            <div className="pb-2">
              {stop.day && <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">{stop.day}</p>}
              <p className="mt-0.5 font-semibold text-ink-900">{stop.name}</p>
              {stop.altitude && (
                <p className="mt-0.5 flex items-center gap-1 text-sm text-ink-500">
                  <Mountain size={13} /> {stop.altitude}
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
      </div>
    </div>
  )
}

function AgenciesTab({ dest }: { dest: NonNullable<ReturnType<typeof getDestination>> }) {
  const matched = agenciesFor(dest)
  const list = matched.length ? matched : agencies
  return (
    <div className="animate-fade-up">
      <h2 className="h-luxe text-[22px] text-ink-900">Book through a licensed operator</h2>
      <p className="mt-2 text-sm text-ink-500">
        {matched.length
          ? `Licensed operators that list ${dest.region.split(/[/(]/)[0].trim()} among their routes.`
          : 'Licensed Nepal trekking operators.'}{' '}
        This isn't an endorsement: read real reviews on each firm's Google listing and confirm its current
        licence via TAAN before paying a deposit.
      </p>

      <div className="mt-6 space-y-3">
        {list.map((a) => (
          <div
            key={a.name}
            className="flex items-center justify-between gap-3 rounded-2xl border border-ink-900/[0.06] bg-white p-4"
          >
            <p className="min-w-0 truncate font-semibold text-ink-900">{a.name}</p>
            <div className="flex shrink-0 flex-wrap justify-end gap-2">
              <a
                href={a.website}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-ink-900/10 px-3 py-1.5 text-xs font-semibold text-ink-700 transition hover:border-brand-400 hover:text-brand-600"
              >
                <Globe size={13} /> Official site
              </a>
              <a
                href={a.maps}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-ink-900/10 px-3 py-1.5 text-xs font-semibold text-ink-700 transition hover:border-brand-400 hover:text-brand-600"
              >
                <MapPin size={13} /> Reviews
              </a>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {AGENCY_DIRECTORIES.map((d) => (
          <a
            key={d.url}
            href={d.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-ink-900/[0.04] px-3 py-1.5 text-xs font-semibold text-ink-700 transition hover:bg-ink-900/[0.08]"
          >
            <ShieldCheck size={13} className="text-emerald-600" /> {d.name.split(' —')[0]} <ArrowUpRight size={12} />
          </a>
        ))}
        <Link
          to="/agencies"
          className="inline-flex items-center gap-1.5 rounded-full bg-ink-900/[0.04] px-3 py-1.5 text-xs font-semibold text-ink-700 transition hover:bg-ink-900/[0.08]"
        >
          All operators <ArrowUpRight size={12} />
        </Link>
      </div>
    </div>
  )
}

function WeatherTab({ dest }: { dest: ReturnType<typeof getDestination> }) {
  const navigate = useNavigate()
  const hasCoords = dest?.lat != null && dest?.lng != null
  const weather = useAsync(
    () => (dest && hasCoords ? fetchPointWeather(dest.lat!, dest.lng!) : Promise.reject(new Error('no-coords'))),
    10 * 60_000,
  )
  if (!dest) return null
  const near = nearby(dest.slug, 5)
  const w = weather.data ? weatherLabel(weather.data.code) : null

  return (
    <div className="animate-fade-up">
      <h2 className="h-luxe text-[22px] text-ink-900">Weather, map & nearby</h2>

      {/* live weather + best season */}
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className="flex items-center gap-4 rounded-2xl border border-ink-900/[0.06] bg-white p-5">
          {weather.loading && !weather.data ? (
            <p className="text-sm text-ink-400">Loading live weather…</p>
          ) : weather.error || !weather.data ? (
            <div className="flex items-start gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-sky-500/10 text-sky-600">
                <CloudSun size={22} />
              </span>
              <p className="text-sm text-ink-500">Live weather is unavailable right now.</p>
            </div>
          ) : (
            <>
              <WeatherIcon code={weather.data.code} size={36} className="text-sky-600" strokeWidth={1.75} />
              <div>
                <p className="text-3xl font-extrabold text-ink-900">
                  {weather.data.tempC != null ? Math.round(weather.data.tempC) : '—'}°C
                </p>
                <p className="text-sm font-medium text-ink-600">{w!.label} · right now</p>
                <p className="mt-1 flex items-center gap-3 text-xs text-ink-500">
                  {weather.data.wind != null && (
                    <span className="inline-flex items-center gap-1">
                      <Wind size={12} /> {Math.round(weather.data.wind)} km/h
                    </span>
                  )}
                  {weather.data.humidity != null && (
                    <span className="inline-flex items-center gap-1">
                      <Droplets size={12} /> {Math.round(weather.data.humidity)}%
                    </span>
                  )}
                </p>
              </div>
            </>
          )}
        </div>

        <div className="flex items-start gap-3 rounded-2xl border border-ink-900/[0.06] bg-white p-5">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-500/10 text-brand-600">
            <Calendar size={22} />
          </span>
          <div>
            <p className="font-semibold text-ink-900">Best time to go</p>
            <p className="text-sm text-ink-600">{dest.bestSeason ?? 'Varies by elevation.'}</p>
            <p className="mt-1 text-xs text-ink-400">Live weather: Open-Meteo</p>
          </div>
        </div>
      </div>

      {/* real map */}
      {hasCoords ? (
        <div className="mt-4 overflow-hidden rounded-2xl border border-ink-900/[0.06]">
          <NepalMap
            places={[dest, ...near]}
            selectedSlug={dest.slug}
            onSelect={(s) => s !== dest.slug && navigate(`/destinations/${s}`)}
            className="h-72 w-full"
          />
        </div>
      ) : (
        <Link
          to="/explore?view=map"
          className="mt-4 grid h-56 place-items-center rounded-2xl px-6 text-center text-sm font-medium text-white transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
          style={{ backgroundImage: categoryGradient(dest.category) }}
        >
          <span className="inline-flex items-center gap-2 rounded-full bg-black/30 px-4 py-2 backdrop-blur">
            <MapPin size={15} /> {dest.name} isn't plotted yet — open the Nepal map
          </span>
        </Link>
      )}

      {/* nearby */}
      {near.length > 0 && (
        <>
          <h3 className="mt-8 text-lg font-bold text-ink-900">Nearby — within reach</h3>
          <div className="mt-4 space-y-2">
            {near.map((n) => (
              <Link
                key={n.slug}
                to={`/destinations/${n.slug}`}
                className="group flex items-center gap-3 rounded-2xl border border-ink-900/[0.06] bg-white p-3 transition hover:shadow-card"
              >
                <SmartImage
                  src={n.image}
                  alt={n.name}
                  gradient={categoryGradient(n.category)}
                  className="h-12 w-16 shrink-0 rounded-lg"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-ink-900 group-hover:text-brand-600">
                    {n.shortName ?? n.name}
                  </p>
                  <p className="truncate text-xs text-ink-500">
                    {n.category} · {n.region}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-bold text-brand-600">{Math.round(n.km)} km</p>
                  <ArrowUpRight size={14} className="ml-auto text-ink-300 transition group-hover:text-brand-500" />
                </div>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

function PermitsTab({ dest }: { dest: ReturnType<typeof getDestination> }) {
  if (!dest) return null
  const price = formatPriceRange(dest.costPerDayMin, dest.costPerDayMax)
  return (
    <div className="animate-fade-up">
      <h2 className="h-luxe text-[22px] text-ink-900">Permits & costs</h2>
      <div className="mt-5 rounded-2xl border border-ink-900/[0.06] bg-white p-5">
        <p className="text-sm text-ink-500">Estimated daily budget</p>
        <p className="text-2xl font-extrabold text-ink-900">{price ?? 'Varies'}</p>
      </div>
      {dest.permits && dest.permits.length > 0 ? (
        <div className="mt-5 overflow-hidden rounded-2xl border border-ink-900/[0.06]">
          {dest.permits.map((p, i) => (
            <div key={i} className="flex items-start justify-between gap-4 border-b border-ink-900/5 bg-white p-4 last:border-0">
              <div>
                <p className="flex items-center gap-2 font-semibold text-ink-900">
                  <FileText size={15} className="text-brand-500" /> {p.name}
                </p>
                {p.note && <p className="mt-1 text-sm text-ink-500">{p.note}</p>}
              </div>
              <span className="shrink-0 text-right text-sm font-bold text-ink-800">{p.cost}</span>
            </div>
          ))}
        </div>
      ) : (
        <Placeholder>
          Specific permit requirements for {dest.name} aren't listed yet. See the{' '}
          <Link to="/permits" className="font-semibold underline">
            Permit Center
          </Link>{' '}
          for all Nepal trekking permits and current fees.
        </Placeholder>
      )}
      <p className="mt-4 text-xs text-ink-400">
        Permit fees change by season and nationality. Confirm current rates with the Nepal Tourism Board.
      </p>
    </div>
  )
}

function GoodToKnowTab({ dest }: { dest: ReturnType<typeof getDestination> }) {
  if (!dest) return null
  const generic = [
    'Carry enough Nepali rupees in cash — ATMs are scarce once you leave the trailhead towns.',
    'Travel insurance that covers high-altitude trekking and helicopter evacuation is strongly advised.',
    'Pack layers: Himalayan weather swings from warm sun to sub-zero within a single day.',
  ]
  const tips = dest.goodToKnow && dest.goodToKnow.length > 0 ? dest.goodToKnow : generic
  return (
    <div className="animate-fade-up">
      <h2 className="h-luxe text-[22px] text-ink-900">Good to know</h2>
      <ul className="mt-5 space-y-3">
        {tips.map((t) => (
          <li key={t} className="flex items-start gap-3 rounded-xl border border-ink-900/[0.06] bg-white p-4 text-sm text-ink-700">
            <Info size={16} className="mt-0.5 shrink-0 text-brand-500" />
            {t}
          </li>
        ))}
      </ul>
    </div>
  )
}

/* Ready-made journeys with this place on them. Hidden when there are none. */
function JourneysHere({ slug }: { slug: string }) {
  const list = journeys.filter((j) => j.stops.some((s) => s.slug === slug)).slice(0, 3)
  if (!list.length) return null
  return (
    <section className="container-px pb-4 pt-10" aria-labelledby="journeys-here-h">
      <h2 id="journeys-here-h" className="h-luxe mb-5 text-[26px] leading-tight text-ink-900 sm:text-[30px]">
        Journeys that stop here
      </h2>
      <ul className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
        {list.map((j) => (
          <li key={j.trip.id}>
            <JourneyCard journey={j} />
          </li>
        ))}
      </ul>
    </section>
  )
}

/* Stays and things to do whose location names this place or its area.
   Hidden when nothing matches. */
function NearHere({ dest }: { dest: NonNullable<ReturnType<typeof getDestination>> }) {
  const { stays, things } = listingsNear(dest)
  if (!stays.length && !things.length) return null
  const row =
    'flex items-center justify-between gap-3 rounded-xl border border-ink-900/[0.07] bg-white px-4 py-3 transition hover:border-brand-400/60'
  return (
    <section className="container-px pb-4 pt-10" aria-labelledby="near-here-h">
      <h2 id="near-here-h" className="h-luxe mb-5 text-[26px] leading-tight text-ink-900 sm:text-[30px]">
        Stay and do nearby
      </h2>
      <div className="grid gap-6 lg:grid-cols-2 [&>*]:min-w-0">
        {stays.length > 0 && (
          <div>
            <p className="mb-2 flex items-center justify-between text-[12px] font-bold uppercase tracking-[0.14em] text-faint">
              Stays <Link to="/hotels" className="normal-case tracking-normal text-brand-600 hover:underline">All stays</Link>
            </p>
            <ul className="space-y-2">
              {stays.map((h) => (
                <li key={h.slug}>
                  <Link to={`/hotels#${h.slug}`} className={row}>
                    <span className="min-w-0">
                      <span className="block truncate font-semibold text-ink-900">{h.name}</span>
                      <span className="block truncate text-[13px] text-ink-500">{h.category} · {h.location}</span>
                    </span>
                    <ChevronRight size={16} className="shrink-0 text-ink-400" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
        {things.length > 0 && (
          <div>
            <p className="mb-2 flex items-center justify-between text-[12px] font-bold uppercase tracking-[0.14em] text-faint">
              Things to do <Link to="/activities" className="normal-case tracking-normal text-brand-600 hover:underline">All things to do</Link>
            </p>
            <ul className="space-y-2">
              {things.map((a) => (
                <li key={a.slug}>
                  <Link to={`/activities#${a.slug}`} className={row}>
                    <span className="min-w-0">
                      <span className="block truncate font-semibold text-ink-900">{a.name}</span>
                      <span className="block truncate text-[13px] text-ink-500">{a.operator} · {a.location}</span>
                    </span>
                    <ChevronRight size={16} className="shrink-0 text-ink-400" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  )
}
