import { lazy, Suspense, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import HomeHero from '@/components/home/HomeHero'
import TravelDesk from '@/components/home/desk/TravelDesk'
import NepalNow from '@/components/home/NepalNow'
import WidgetBoundary from '@/components/WidgetBoundary'
import Seo from '@/components/Seo'
import '@/components/summit/summit.css'

const Tours = lazy(() => import('@/components/summit/Tours').then((m) => ({ default: m.Tours })))
const About = lazy(() => import('@/components/summit/About'))
const TripFinder = lazy(() => import('@/components/summit/TripFinder'))

// The grid reads the whole catalogue and the Ask engine indexes it, so neither
// is part of the first download.
const DiscoverSection = lazy(() => import('@/components/home/discover/DiscoverSection'))
const AskPanel = lazy(() => import('@/components/home/AskPanel'))

/* The Travel Hub: one desk for places, flights, stays and experiences, a few
   real places to open, and the practical things to check before setting out. */
export default function HomePage() {
  const [interest, plan] = useState<string | null>(null)
  const [params] = useSearchParams()
  // A shared desk URL may not include the anchor. Scroll only on entry,
  // never when a visitor changes tabs or edits the form.
  const [entryDesk] = useState(() => params.has('desk') && !window.location.hash)
  useEffect(() => {
    if (!entryDesk) return
    const id = requestAnimationFrame(() =>
      document.getElementById('travel-desk')?.scrollIntoView({ behavior: 'instant' }),
    )
    return () => cancelAnimationFrame(id)
  }, [entryDesk])
  // The Ask panel stays mounted once asked for, after ?ask leaves the address.
  const asked = params.get('ask') != null
  const [askedBefore, setAskedBefore] = useState(asked)
  if (asked && !askedBefore) setAskedBefore(true)
  const wantsAsk = asked || askedBefore

  // The negative margin and padding carry the paper colour across the footer's
  // top margin.
  return (
    <div className="hub -mb-12 bg-hub-bg pb-12 text-hub-ink">
      <Seo path="/" />
      <div className="np np-summit" id="home">
        <HomeHero plan={() => plan('')} />
        <WidgetBoundary label="Popular tours" link={{ href: '/journeys', text: 'View all journeys' }}>
          <Suspense
            fallback={
              <div className="min-h-[44rem]" role="status">
                Loading journeys…
              </div>
            }
          >
            <Tours gallery={false} />
          </Suspense>
        </WidgetBoundary>
      </div>

      <div id="travel-desk" className="container-px relative z-10 mt-16 scroll-mt-24 lg:mt-24">
        {wantsAsk && (
          <WidgetBoundary
            label="Ask Nepal"
            link={{ href: '/explore', text: 'Browse the guide' }}
            className="mb-4 rounded-[19px]"
          >
            <Suspense fallback={null}>
              <AskPanel />
            </Suspense>
          </WidgetBoundary>
        )}
        <TravelDesk />
      </div>

      <WidgetBoundary
        label="This section"
        link={{ href: '/explore', text: 'Browse the guide' }}
        className="container-px py-12"
      >
        <Suspense
          fallback={
            <div className="container-px min-h-[36rem] pt-12 text-hub-muted" role="status">
              Loading places…
            </div>
          }
        >
          <DiscoverSection />
        </Suspense>
      </WidgetBoundary>

      <div className="np np-summit">
        <Suspense fallback={null}>
          <About plan={(theme = '') => plan(theme)} />
        </Suspense>
      </div>
      <NepalNow />
      {interest !== null && (
        <Suspense
          fallback={
            <p
              role="status"
              className="fixed inset-x-0 bottom-6 z-50 mx-auto w-fit rounded-full bg-ink px-6 py-3 text-white"
            >
              Opening trip finder…
            </p>
          }
        >
          <TripFinder initial={interest} onDismiss={() => plan(null)} />
        </Suspense>
      )}
    </div>
  )
}
