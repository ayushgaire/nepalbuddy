import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Map, MapPin, ChevronDown, Route } from 'lucide-react'
import { askNepal, ASK_EXAMPLES, type AskResult, type AskFollowup } from '@/lib/search'
import AskBar, { AskExamples } from '@/components/ask/AskBar'
import AskResultBoard from '@/components/ask/AskResultBoard'
import { getDestination } from '@/data/destinations'
import { localImage } from '@/lib/images'
import type { Destination } from '@/data/types'
import SmartImage from '@/components/SmartImage'
import HeroPlaceMap from '@/components/home/HeroPlaceMap'
import { HERO_POOL, HERO_ROTATE_MS } from '@/components/home/heroPool'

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
  const place = getDestination(shot.slug) ?? getDestination('everest-base-camp')!
  const [query, setQuery] = useState('')
  const [result, setResult] = useState<AskResult | null>(null)
  const [openPlace, setOpenPlace] = useState<Destination | null>(null)

  const run = (q: string) => {
    setQuery(q)
    setResult(askNepal(q))
  }
  const submit = () => {
    if (query.trim()) setResult(askNepal(query))
  }
  const onFollowup = (f: AskFollowup) => run(f.query)
  const reset = () => {
    setQuery('')
    setResult(null)
  }

  return (
    <section aria-label="Ask Nepal">
      <div className="relative isolate flex min-h-[32rem] items-end overflow-hidden bg-ink sm:min-h-[40rem] lg:min-h-[78svh]">
        {/* Cross-fading photo stack: the last shot stays underneath while the new one fades in. */}
        {prev && (
          <SmartImage
            key={`prev-${prev.slug}`}
            src={localImage(prev.slug) ?? ''}
            alt=""
            className="absolute inset-0 -z-30 h-full w-full"
          />
        )}
        <SmartImage
          key={shot.slug}
          src={localImage(shot.slug) ?? place.image}
          alt={shot.alt}
          eager
          className={`absolute inset-0 -z-20 h-full w-full ${prev ? 'motion-safe:animate-hero-fade' : ''}`}
          imgClassName="motion-safe:animate-ken-burns"
        />
        {/* Deep base scrim for legibility; a whisper at the top keeps the nav readable */}
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-black/95 via-black/50 to-black/10" />
        <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-32 bg-gradient-to-b from-black/45 to-transparent" />

        <div className="container-px w-full pb-14 pt-28 text-white sm:pb-20">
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
            className="h-luxe max-w-3xl text-5xl leading-[0.98] motion-safe:animate-fade-up sm:text-6xl lg:text-7xl"
            style={{ animationDelay: '90ms' }}
          >
            Where the Himalaya <em className="not-italic text-brass-300">begins.</em>
          </h1>
          <p
            className="mt-5 max-w-xl text-[15px] leading-relaxed text-white/80 motion-safe:animate-fade-up sm:text-[17px]"
            style={{ animationDelay: '170ms' }}
          >
            Ready-made routes with every stop on the map, from your first night to your flight home.
          </p>
          <div
            className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3 motion-safe:animate-fade-up"
            style={{ animationDelay: '250ms' }}
          >
            <Link to="/journeys" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-brass-500 px-6 text-sm font-bold text-ink shadow-lift transition hover:bg-brass-300">
              <Route size={17} /> Find your journey <ArrowRight size={17} />
            </Link>
            <Link to="/explore?view=map" className="inline-flex min-h-12 items-center gap-2 text-sm font-bold text-white/90 underline-offset-4 hover:underline">
              <Map size={17} /> Explore the map
            </Link>
          </div>
          <button
            type="button"
            onClick={() => setOpenPlace(place)}
            className="mt-6 inline-flex min-h-10 items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white/95 ring-1 ring-white/15 backdrop-blur transition hover:bg-white/20 motion-safe:animate-fade-up"
            style={{ animationDelay: '330ms' }}
          >
            <MapPin size={14} /> {shot.label}
          </button>
        </div>

        {/* Elegant scroll cue — desktop only, hidden under reduced motion by motion-safe */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-5 hidden flex-col items-center gap-1 text-white/55 lg:flex"
        >
          <span className="text-[10px] font-semibold uppercase tracking-[0.25em]">Scroll</span>
          <ChevronDown size={16} className="motion-safe:animate-scroll-cue" />
        </div>
      </div>
      <div className="dhaka-band" aria-hidden />
      <div className="container-px py-5 sm:py-7">
        <AskBar value={query} onChange={setQuery} onSubmit={submit} tone="dark" placeholder="Ask Nepal about treks, cities or weekend trips" />
        {!result && <div className="mt-3"><AskExamples examples={ASK_EXAMPLES.slice(0, 2)} onPick={run} tone="dark" /></div>}
      </div>

      {/* The answer board — grounded only in the real catalogue. */}
      {result && (
        <div className="relative z-10 mx-auto max-w-5xl px-4 pb-4 sm:px-6">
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

      {openPlace && <HeroPlaceMap place={openPlace} onClose={() => setOpenPlace(null)} />}
    </section>
  )
}
