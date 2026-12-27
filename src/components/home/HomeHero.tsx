import { lazy, Suspense, useState } from 'react'
import HorizonIntro from './HorizonIntro'
import { createPortal } from 'react-dom'
import { ArrowDown, MapPin } from 'lucide-react'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import type { Destination } from '@/data/types'

// Catalogue + Leaflet: fetched only when someone taps the place chip.
const HeroPlaceMap = lazy(() => import('@/components/home/HeroPlaceMap'))

export default function HomeHero({ plan, preview = false }: { plan: () => void; preview?: boolean }) {
  const [openPlace, setOpenPlace] = useState<Destination | null>(null)

  const openPokhara = async () => {
    const { getDestination } = await import('@/data/destinations')
    setOpenPlace(getDestination('pokhara') ?? null)
  }

  return (
    <>
      <section className="np-hero" aria-labelledby="home-title">
        {!preview ? (
          <HorizonIntro plan={plan} />
        ) : (
          <>
            <img className="np-bg" src="/summit/sunrise.webp" alt="" />
            <h1 id="home-title">
              Nepal <em>Without Limits.</em>
              <br />
              Discover beyond the ordinary.
            </h1>
            <div className="np-action">
              <p>
                Journey through Nepal at your own pace, from the trails of Annapurna to the quiet shores of
                Phewa Lake.
              </p>
              <button className="np-pill" onClick={plan}>
                Build my trip now
              </button>
            </div>
          </>
        )}
        {!preview && (
          <div className="summit-shortcuts">
            <button onClick={() => void openPokhara()} aria-label="Pokhara on the map">
              <MapPin size={16} aria-hidden /> Pokhara map
            </button>
            <a href="#travel-desk">
              Travel desk <ArrowDown size={16} aria-hidden />
            </a>
          </div>
        )}
      </section>
      {openPlace &&
        createPortal(
          <ErrorBoundary fallback={() => null}>
            <Suspense fallback={null}>
              <HeroPlaceMap place={openPlace} onClose={() => setOpenPlace(null)} />
            </Suspense>
          </ErrorBoundary>,
          document.body,
        )}
    </>
  )
}
