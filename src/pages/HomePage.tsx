import { lazy, Suspense, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import HomeHero from '@/components/home/HomeHero'
import TravelDesk from '@/components/home/desk/TravelDesk'
import NepalNow from '@/components/home/NepalNow'
import WidgetBoundary from '@/components/WidgetBoundary'
import Seo from '@/components/Seo'

// The grid reads the whole catalogue and the Ask engine indexes it, so neither
// is part of the first download.
const DiscoverSection = lazy(() => import('@/components/home/discover/DiscoverSection'))
const AskPanel = lazy(() => import('@/components/home/AskPanel'))

/* The Travel Hub: one desk for places, flights, stays and experiences, a few
   real places to open, and the practical things to check before setting out. */
export default function HomePage() {
  const [params] = useSearchParams()
  // The Ask panel stays mounted once asked for, after ?ask leaves the address.
  const asked = params.get('ask') != null
  const [askedBefore, setAskedBefore] = useState(asked)
  if (asked && !askedBefore) setAskedBefore(true)
  const wantsAsk = asked || askedBefore

  // The negative margin and padding carry the paper colour across the footer's
  // top margin.
  return (
    <div className="hub -mb-12 bg-hub-bg pb-12 pt-16 text-hub-ink lg:pt-[74px]">
      <Seo path="/" />
      <HomeHero />

      <div id="travel-desk" className="container-px relative z-10 -mt-9 scroll-mt-24">
        {wantsAsk && (
          <WidgetBoundary label="Ask Nepal" link={{ href: '/explore', text: 'Browse the guide' }} className="mb-4 rounded-[19px]">
            <Suspense fallback={null}>
              <AskPanel />
            </Suspense>
          </WidgetBoundary>
        )}
        <TravelDesk />
      </div>

      <WidgetBoundary label="This section" link={{ href: '/explore', text: 'Browse the guide' }} className="container-px py-12">
        <Suspense fallback={<div className="container-px min-h-[36rem] pt-12 text-hub-muted" role="status">Loading places…</div>}>
          <DiscoverSection />
        </Suspense>
      </WidgetBoundary>

      <NepalNow />
    </div>
  )
}
