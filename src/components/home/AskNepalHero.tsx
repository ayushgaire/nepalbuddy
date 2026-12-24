import { useEffect, useState, Suspense, lazy } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Map, MapPin, Route, Search } from 'lucide-react'
import type { AskResult, AskFollowup } from '@/lib/search'
import AskBar, { AskExamples } from '@/components/ask/AskBar'
import AskResultBoard from '@/components/ask/AskResultBoard'
import { localImage } from '@/lib/images'
import type { Destination } from '@/data/types'
import SmartImage from '@/components/SmartImage'
import { HERO_POOL, HERO_ROTATE_MS } from '@/components/home/heroPool'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { ErrorBoundary } from '@/components/ErrorBoundary'

// The hero paints from a tiny chunk. Everything data-heavy below it is deferred
// so the full catalogue never lands in the initial download:
//  - TripFinder pulls the journeys engine + starterTrips → its own lazy chunk.
//  - HeroPlaceMap pulls the catalogue + Leaflet → lazy chunk (opened on tap).
//  - the Ask engine (lib/search, which indexes the whole catalogue) is imported
//    on first query, and the one destination the map modal needs is fetched on tap.
const TripFinder = lazy(() => import('@/components/home/TripFinder'))
const HeroPlaceMap = lazy(() => import('@/components/home/HeroPlaceMap'))

/** Same outer shape as TripFinder, so deferring it causes no layout shift. */
function FinderFallback() {
  return (
    <div
      className="rounded-token-xl border border-white/10 bg-surface p-4 shadow-lift sm:p-5"
      style={{ minHeight: 500 }}
      aria-hidden
    />
  )
}

const HERO_FALLBACK_IMAGE = '/images/everest.jpg'

/** A fresh random start on every visit, then a slow fade to the next photo. */
function useHeroShot() {
  const [i, setI] = useState(() => Math.floor(Math.random() * HERO_POOL.length))
  const [prev, setPrev] = useState<number | null>(null)
  useEffect(() => {
    const t = window.setInterval(() => {
      const next = (i + 1) % HERO_POOL.length
      // Load the next photo first so the fade never shows a blank frame.
      const img = new Image()
      img.onload = () => {
        setPrev(i)
        setI(next)
      }
      img.src = localImage(HERO_POOL[next].slug) ?? ''
    }, HERO_ROTATE_MS)
    return () => window.clearInterval(t)
  }, [i])
  return { shot: HERO_POOL[i], prev: prev == null ? null : HERO_POOL[prev] }
}

export default function AskNepalHero() {
  const { shot, prev } = useHeroShot()
  const [query, setQuery] = useState('')
  const [result, setResult] = useState<AskResult | null>(null)
  const [openPlace, setOpenPlace] = useState<Destination | null>(null)
  const [examples, setExamples] = useState<string[]>([])

  // The Ask engine indexes the whole catalogue, so it is fetched on first use
  // rather than shipped in the initial bundle.
  const run = async (q: string) => {
    setQuery(q)
    const { askNepal } = await import('@/lib/search')
    setResult(askNepal(q))
  }
  const submit = async () => {
    const q = query.trim()
    if (!q) return
    const { askNepal } = await import('@/lib/search')
    setResult(askNepal(q))
  }
  const onFollowup = (f: AskFollowup) => {
    void run(f.query)
  }
  const reset = () => {
    setQuery('')
    setResult(null)
  }
  // The place-map modal needs one destination record; fetch it with the catalogue
  // on tap so the hero never pulls the catalogue just to paint.
  const openHeroPlace = async () => {
    const { getDestination } = await import('@/data/destinations')
    setOpenPlace(getDestination(shot.slug) ?? null)
  }
  // One box, two ways in: tap through the finder, or type a question.
  // The header search opens it as /?ask=1, or /?ask=<question>.
  const wide = useMediaQuery('(min-width: 1024px)')
  const [params, setParams] = useSearchParams()
  const askParam = params.get('ask')
  const [asking, setAsking] = useState(askParam != null)
  useEffect(() => {
    if (askParam == null) return
    setAsking(true)
    if (askParam !== '1' && askParam.trim()) void run(askParam)
    const next = new URLSearchParams(params)
    next.delete('ask')
    setParams(next, { replace: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [askParam])

  // Load the example prompts alongside the Ask engine the first time the panel opens.
  useEffect(() => {
    if (asking && examples.length === 0) {
      void import('@/lib/search').then((m) => setExamples(m.ASK_EXAMPLES))
    }
  }, [asking, examples.length])
  const panel = asking ? (
    <div className="rounded-token-xl bg-surface p-4 text-ink shadow-lift sm:p-5">
      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="flex items-center gap-2 text-[15px] font-bold text-ink-900">
          <Search size={17} className="text-brand-600" aria-hidden /> Ask Nepal
        </p>
        <button type="button" onClick={() => setAsking(false)} className="inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold text-muted hover:bg-canvas hover:text-ink-900">
          <Route size={14} aria-hidden /> Use the finder
        </button>
      </div>
      <AskBar value={query} onChange={setQuery} onSubmit={submit} tone="dark" autoFocus placeholder="Places, treks, weekend trips…" />
      {!result && examples.length > 0 && (
        <div className="mt-3"><AskExamples examples={examples.slice(0, 3)} onPick={run} tone="dark" /></div>
      )}
    </div>
  ) : (
    // If the finder's chunk fails to load, keep the hero and offer the Ask path
    // (which uses a different chunk) rather than blanking the panel.
    <ErrorBoundary
      fallback={() => (
        <div className="rounded-token-xl bg-surface p-5 text-ink shadow-lift">
          <p className="text-[15px] font-bold text-ink-900">The trip finder didn’t load</p>
          <p className="mt-1 text-sm text-muted">Your connection may have dropped.</p>
          <button
            type="button"
            onClick={() => setAsking(true)}
            className="mt-4 inline-flex min-h-10 items-center gap-1.5 rounded-full bg-brand-600 px-4 text-[13px] font-semibold text-white transition hover:bg-brand-700"
          >
            <Search size={14} aria-hidden /> Ask Nepal instead
          </button>
        </div>
      )}
    >
      <Suspense fallback={<FinderFallback />}>
        <TripFinder onAsk={() => setAsking(true)} />
      </Suspense>
    </ErrorBoundary>
  )

  return (
    <section aria-label="Find your Nepal trip">
      <div className="relative isolate overflow-hidden bg-ink">
        {/* Cross-fading photo stack: the last shot stays underneath while the new one fades in. */}
        {prev && (
          <SmartImage
            key={`prev-${prev.slug}`}
            src={localImage(prev.slug) ?? ''}
            alt=""
            sizes="100vw"
            className="absolute inset-0 -z-30 h-full w-full"
          />
        )}
        <SmartImage
          key={shot.slug}
          src={localImage(shot.slug) ?? HERO_FALLBACK_IMAGE}
          alt={shot.alt}
          eager
          className={`absolute inset-0 -z-20 h-full w-full ${prev ? 'motion-safe:animate-hero-fade' : ''}`}
          imgClassName="motion-safe:animate-ken-burns"
        />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-black/90 via-black/45 to-black/25 lg:bg-gradient-to-r lg:from-black/80 lg:via-black/40 lg:to-black/10" />

        <div className="container-px grid min-h-[30rem] items-end gap-8 pb-24 pt-28 text-white sm:min-h-[34rem] lg:min-h-[44rem] lg:grid-cols-[1.1fr_minmax(0,25rem)] lg:items-center lg:pb-16">
          <div>
            {/* नमस्ते is set large, upright and untracked: letter-spacing and small
                caps break Devanagari joins, and thin orange on a photo vanished. */}
            <p className="mb-4 flex items-center gap-3 motion-safe:animate-fade-up">
              <span lang="ne" className="font-deva text-[30px] font-semibold leading-none tracking-normal text-white drop-shadow-[0_2px_10px_rgba(0,0,0,.6)] sm:text-[38px]">
                नमस्ते
              </span>
              <span aria-hidden className="h-6 w-px bg-brass-300/70" />
              <span className="text-[12px] font-semibold uppercase tracking-[0.24em] text-brass-300 [text-shadow:0_1px_8px_rgba(0,0,0,.75)] sm:text-[13px]">Welcome to Nepal</span>
            </p>
            <h1
              className="h-luxe max-w-2xl text-5xl leading-[0.98] motion-safe:animate-fade-up sm:text-6xl lg:text-7xl"
              style={{ animationDelay: '90ms' }}
            >
              Where the Himalaya <em className="not-italic text-brass-300">begins.</em>
            </h1>
            <p className="mt-4 max-w-md text-[15px] text-white/80 motion-safe:animate-fade-up sm:text-[17px]" style={{ animationDelay: '170ms' }}>
              Pick a route. Every stop is on the map.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-2 motion-safe:animate-fade-up" style={{ animationDelay: '250ms' }}>
              <Link to="/explore?view=map" className="inline-flex min-h-10 items-center gap-2 rounded-full bg-white/10 px-4 text-[13px] font-bold text-white ring-1 ring-white/20 backdrop-blur transition hover:bg-white/20">
                <Map size={15} /> Explore the map
              </Link>
              <button
                type="button"
                onClick={() => void openHeroPlace()}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-white/10 px-4 text-[13px] font-semibold text-white/95 ring-1 ring-white/15 backdrop-blur transition hover:bg-white/20"
              >
                <MapPin size={14} /> {shot.label}
              </button>
            </div>
          </div>

          {/* Desktop: the finder sits in the photo. It is rendered once, in one
              place, so its picks and the Ask field never exist twice. */}
          {wide && <div>{panel}</div>}
        </div>
      </div>
      <div className="dhaka-band" aria-hidden />

      {/* Phone and tablet: the finder overlaps the bottom of the photo. */}
      {!wide && <div className="container-px relative z-10 -mt-20">{panel}</div>}

      {/* The answer board — grounded only in the real catalogue. */}
      {result && (
        <div className="relative z-10 mx-auto mt-4 max-w-5xl px-4 sm:px-6">
          <div
            className="rounded-token-xl border border-line bg-surface p-4 shadow-lift sm:p-6"
            role="region"
            aria-live="polite"
            aria-label="Answer"
          >
            <AskResultBoard result={result} onFollowup={onFollowup} onReset={reset} />
          </div>
        </div>
      )}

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
