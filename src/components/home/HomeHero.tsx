import { lazy, Suspense, useState } from 'react'
import { MapPin } from 'lucide-react'
import SmartImage from '@/components/SmartImage'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import type { Destination } from '@/data/types'

// Catalogue + Leaflet: fetched only when someone taps the place chip.
const HeroPlaceMap = lazy(() => import('@/components/home/HeroPlaceMap'))

/** Credit per public/images/CREDITS.md; CC BY-SA asks for it to be shown. */
const PHOTO = {
  src: '/images/paragliding-pokhara.jpg',
  alt: 'Machhapuchhre rising above cloud and forested hills, with paragliders over Pokhara',
  author: 'Amogh Risal',
  licence: 'CC BY-SA 4.0',
  page: 'https://commons.wikimedia.org/wiki/File:Machhapuchhre_Himal_Pokhara.jpg',
}

export default function HomeHero() {
  const [openPlace, setOpenPlace] = useState<Destination | null>(null)

  const openPokhara = async () => {
    const { getDestination } = await import('@/data/destinations')
    setOpenPlace(getDestination('pokhara') ?? null)
  }

  return (
    <section aria-labelledby="home-title" className="relative isolate overflow-hidden bg-[#233a40] text-white">
      <SmartImage
        src={PHOTO.src}
        alt={PHOTO.alt}
        eager
        className="absolute inset-0 -z-20 h-full w-full"
        imgClassName="[object-position:68%_40%] sm:[object-position:62%_44%] lg:[object-position:50%_46%]"
      />
      {/* Dark on the left for the words, clear on the right for the mountain. */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-gradient-to-b from-[#1d2f2a]/85 via-[#1d2f2a]/55 to-[#1d2f2a]/45 md:bg-gradient-to-r md:from-[#1d2f2a]/90 md:via-[#1d2f2a]/55 md:to-transparent"
      />

      <div className="container-px flex min-h-[27rem] flex-col justify-center pb-24 pt-10 sm:min-h-[29rem] lg:min-h-[31rem] lg:pb-20">
        <p className="flex items-center gap-3 text-[13px] font-bold uppercase tracking-[0.22em] text-hub-apricot">
          <span aria-hidden className="h-0.5 w-6 bg-hub-apricot" />
          Nepal Travel Hub
        </p>
        <h1
          id="home-title"
          className="mt-4 font-display text-[clamp(2.75rem,7.5vw,4.5rem)] font-medium leading-[0.98] tracking-[-0.02em] [text-shadow:0_2px_20px_rgba(0,0,0,.3)] max-[359px]:text-[2.4rem]"
        >
          <span className="block">Explore Nepal.</span>
          <span className="block">
            Plan <span className="text-hub-apricot">everything.</span>
          </span>
        </h1>
        <p className="mt-5 max-w-[31rem] text-base leading-relaxed text-white/95 [text-shadow:0_1px_10px_rgba(0,0,0,.45)] sm:text-[17px]">
          Find places, flights, stays and local experiences. Bring your whole journey together.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 lg:absolute lg:inset-x-0 lg:bottom-14 lg:mx-auto lg:max-w-container lg:justify-end lg:px-8">
          <a
            href={PHOTO.page}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[11px] font-medium text-white/80 underline-offset-2 hover:underline lg:order-first"
          >
            Photo: {PHOTO.author}, {PHOTO.licence}
          </a>
          <button
            type="button"
            onClick={() => void openPokhara()}
            aria-label="Machhapuchhre, Pokhara: show on the map"
            className="order-first inline-flex min-h-11 items-center gap-2 rounded-full border border-white/35 bg-[#1d2f2a]/70 px-4 text-[13px] font-semibold backdrop-blur transition hover:bg-[#1d2f2a]/90 lg:order-last"
          >
            <MapPin size={15} aria-hidden /> Machhapuchhre · Pokhara
          </button>
        </div>
      </div>

      {openPlace && (
        <ErrorBoundary fallback={() => null}>
          <Suspense fallback={null}>
            <HeroPlaceMap place={openPlace} onClose={() => setOpenPlace(null)} />
          </Suspense>
        </ErrorBoundary>
      )}
    </section>
  )
}
