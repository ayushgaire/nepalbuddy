import { useEffect } from 'react'
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom'
import { destinations, getDestination, RETIRED_PLACES } from '@/data/destinations'
import { localImage } from '@/lib/images'
import { hubSections, hasRouteSection, isTrek } from '@/lib/destinationHub'
import { journeys } from '@/lib/journeys'
import DestinationCard from '@/components/DestinationCard'
import Reveal from '@/components/Reveal'
import ReportError from '@/components/ReportError'
import Seo from '@/components/Seo'
import JourneyCard from '@/components/journeys/JourneyCard'
import HubHero from '@/components/destination/HubHero'
import HubNav from '@/components/destination/HubNav'
import OverviewSection from '@/components/destination/OverviewSection'
import RouteSection from '@/components/destination/RouteSection'
import WeatherMapSection from '@/components/destination/WeatherMapSection'
import StayDoSection from '@/components/destination/StayDoSection'
import AgenciesSection from '@/components/destination/AgenciesSection'
import PermitsCostsSection from '@/components/destination/PermitsCostsSection'
import GoodToKnowSection from '@/components/destination/GoodToKnowSection'
import { textLink } from '@/components/destination/ui'
import type { Destination } from '@/data/types'

const SITE = 'https://nepalbuddy.com'
/* Long enough for the page to draw, then again once photos have loaded. */
const JUMP_DELAYS_MS = [60, 500]

/* Old addresses of retired places open the activity that replaced them. */
export default function DestinationDetailPage() {
  const { slug = '' } = useParams()
  const moved = RETIRED_PLACES[slug]
  if (moved) return <Navigate to={moved} replace />
  const dest = getDestination(slug)
  if (!dest) return <NotFound />
  return <DestinationHub key={slug} dest={dest} />
}

function NotFound() {
  return (
    <div className="container-px flex min-h-[70vh] flex-col items-center justify-center pt-16 text-center">
      <h1 className="text-2xl font-bold text-ink-900">Destination not found</h1>
      <p className="mt-2 text-ink-500">We couldn&apos;t find that one. Try exploring the full list.</p>
      <Link to="/explore" className="btn-primary mt-6">
        Back to Explore
      </Link>
    </div>
  )
}

function goToSection(id: string, behavior?: ScrollBehavior) {
  const section = document.getElementById(id)
  if (!section) return
  section.scrollIntoView({ behavior })
  section.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true })
}

function DestinationHub({ dest }: { dest: Destination }) {
  const [searchParams, setSearchParams] = useSearchParams()

  // A shared ?tab=weather link opens the page at that section.
  useEffect(() => {
    const id = searchParams.get('tab')
    if (!id) return
    const timers = JUMP_DELAYS_MS.map((ms) => window.setTimeout(() => goToSection(id, 'instant' as ScrollBehavior), ms))
    return () => timers.forEach((t) => window.clearTimeout(t))
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only on arrival; clicks scroll themselves
  }, [])

  const go = (id: string) => {
    const next = new URLSearchParams(searchParams)
    next.set('tab', id)
    setSearchParams(next, { replace: true })
    goToSection(id)
  }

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

  // The negative margin and padding carry the paper colour across the footer's
  // top margin, as on the home page.
  return (
    <div className="hub -mb-12 bg-hub-bg pb-12 pt-16 text-hub-ink">
      <Seo
        title={dest.name}
        description={dest.summary}
        path={destPath}
        image={ogImage}
        imageAlt={dest.name}
        type="article"
        jsonLd={structuredData}
      />
      <HubHero dest={dest} />
      <HubNav name={dest.name} slug={dest.slug} sections={hubSections(dest)} onGo={go} />

      <div className="container-px">
        <OverviewSection dest={dest} />
        {hasRouteSection(dest) && <RouteSection dest={dest} />}
        <WeatherMapSection dest={dest} />
        <StayDoSection dest={dest} />
        {isTrek(dest) && <AgenciesSection dest={dest} />}
        <PermitsCostsSection dest={dest} />
        <GoodToKnowSection dest={dest} />
      </div>

      <MoreToExplore dest={dest} />
    </div>
  )
}

/* Journeys through here, similar places, and the way back to the home grid. */
function MoreToExplore({ dest }: { dest: Destination }) {
  const through = journeys.filter((j) => j.stops.some((s) => s.slug === dest.slug)).slice(0, 3)
  const similar = destinations.filter((d) => d.slug !== dest.slug && d.category === dest.category).slice(0, 3)
  const heading = 'mb-5 font-display text-[28px] font-medium leading-tight text-hub-ink sm:text-[34px]'

  return (
    <div className="container-px border-t border-hub-line pt-10">
      {through.length > 0 && (
        <section aria-labelledby="journeys-here-h" className="mb-10">
          <h2 id="journeys-here-h" className={heading}>Journeys that stop here</h2>
          <ul className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
            {through.map((j) => (
              <li key={j.trip.id}>
                <JourneyCard journey={j} />
              </li>
            ))}
          </ul>
        </section>
      )}
      {similar.length > 0 && (
        <section aria-labelledby="similar-h">
          <h2 id="similar-h" className={heading}>You might also like</h2>
          <Reveal className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
            {similar.map((d) => (
              <DestinationCard key={d.slug} dest={d} />
            ))}
          </Reveal>
        </section>
      )}
      <p className="mt-4 flex flex-wrap gap-x-6">
        <Link to="/?discover=all#discover-title" className={textLink}>Discover your next stop</Link>
        <Link to="/explore" className={textLink}>See every place</Link>
      </p>
      <p className="mt-4 text-sm text-hub-muted">
        NepalBuddy takes no payment here. A request or a provider link is not a confirmed booking.
      </p>
      <div className="mt-4 border-t border-hub-line pt-4">
        <ReportError context={dest.name} />
      </div>
    </div>
  )
}
