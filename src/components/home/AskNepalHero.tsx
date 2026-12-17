import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { MapPin, ChevronLeft, ChevronRight, ArrowRight, BadgeCheck } from 'lucide-react'
import { askNepal, ASK_EXAMPLES, type AskResult, type AskFollowup } from '@/lib/search'
import AskBar, { AskExamples } from '@/components/ask/AskBar'
import AskResultBoard from '@/components/ask/AskResultBoard'
import { Verified } from '@/components/trust/TrustChips'
import { destinations } from '@/data/destinations'
import { localImage } from '@/lib/images'
import type { Destination } from '@/data/types'
import HeroPlaceMap from '@/components/home/HeroPlaceMap'

/* ── "Ask Nepal" — the home hero ──
   A full-bleed scene of real, verified places (every image is a local photo of a
   catalogue place with real coordinates). The scene headline sits on the photo;
   the Ask box floats below as a raised glass panel bridging the image and the
   page, so the one primary action reads as the focal point. A small chip names
   the place and opens the map at that spot. everest-base-camp stays first so
   index.html's LCP preload still applies. */

const ROTATE_MS = 10000

function usePrefersReducedMotion(): boolean {
  const [reduce, setReduce] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduce(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])
  return reduce
}

/** Verified places that have a real local photo and real coordinates. */
function useHeroPlaces(): Destination[] {
  return useMemo(() => {
    const withPhoto = destinations.filter(
      (d) => localImage(d.slug) && d.lat != null && d.lng != null,
    )
    const first = withPhoto.filter((d) => d.slug === 'everest-base-camp')
    const rest = withPhoto.filter((d) => d.slug !== 'everest-base-camp')
    // Fisher–Yates: a fresh order each visit, flagship photo still first.
    for (let i = rest.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[rest[i], rest[j]] = [rest[j], rest[i]]
    }
    return [...first, ...rest]
  }, [])
}

function HeroStage({
  places,
  slim,
  onOpen,
  children,
}: {
  places: Destination[]
  slim: boolean
  onOpen: (p: Destination) => void
  children?: React.ReactNode
}) {
  const reduce = usePrefersReducedMotion()
  const [i, setI] = useState(0)
  const [prevI, setPrevI] = useState<number | null>(null)
  const [paused, setPaused] = useState(false)

  const go = (next: number) => {
    setI((cur) => {
      setPrevI(cur)
      return (next + places.length) % places.length
    })
  }

  // Auto-advance, unless paused (hover/focus) or the viewer prefers less motion.
  useEffect(() => {
    if (paused || reduce || places.length < 2) return
    const t = setInterval(() => go(i + 1), ROTATE_MS)
    return () => clearInterval(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused, reduce, places.length, i])

  // Drop the outgoing layer once its crossfade is done.
  useEffect(() => {
    if (prevI == null) return
    const t = setTimeout(() => setPrevI(null), 950)
    return () => clearTimeout(t)
  }, [prevI, i])

  // Preload the next photo so the fade never shows a gap.
  useEffect(() => {
    const n = places[(i + 1) % places.length]
    const src = n && localImage(n.slug)
    if (src) {
      const im = new Image()
      im.src = src
    }
  }, [i, places])

  const current = places[i]
  const previous = prevI != null ? places[prevI] : null

  const stageHeight = slim
    ? 'h-[30vh] min-h-[200px]'
    : 'h-[72vh] min-h-[500px] lg:max-h-[820px]'

  return (
    <div
      className={'relative w-full overflow-hidden bg-ink transition-[height] duration-500 ' + stageHeight}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {previous && localImage(previous.slug) && (
        <img
          key={previous.slug + '-out'}
          src={localImage(previous.slug)}
          alt=""
          aria-hidden
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
      <img
        key={current.slug}
        src={localImage(current.slug)}
        alt={`${current.name}, ${current.region}, Nepal`}
        decoding="async"
        className="nb-hero-fade absolute inset-0 h-full w-full object-cover"
      />
      {/* Scrim — strong top + bottom so the scene headline and chips stay legible
          across every photo in the rotation. */}
      <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-ink/55 via-ink/15 to-ink/75" />

      {/* Place chip — top-left, out of the way of the headline and the ask panel. */}
      <button
        type="button"
        onClick={() => onOpen(current)}
        className="group/chip absolute left-4 top-4 inline-flex max-w-[82%] items-center gap-2.5 rounded-full bg-ink/45 py-2 pl-2.5 pr-4 text-left ring-1 ring-inset ring-white/20 backdrop-blur transition hover:bg-ink/65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:left-5 sm:top-5"
        aria-label={`${current.shortName ?? current.name}, ${current.region} — see location and nearby places on the map`}
      >
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-500 text-white">
          <MapPin size={15} />
        </span>
        <span className="min-w-0">
          <span className="block truncate text-[13.5px] font-bold leading-tight text-white">
            {current.shortName ?? current.name}
          </span>
          <span className="block truncate text-[11px] leading-tight text-white/70">
            {current.region} · See on map
          </span>
        </span>
      </button>

      {/* Slide controls — desktop only; mobile auto-rotates. */}
      {places.length > 1 && !slim && (
        <div className="absolute right-5 top-5 hidden items-center gap-2 sm:flex">
          <span className="rounded-full bg-ink/45 px-2.5 py-1 text-[11.5px] font-semibold tabular-nums text-white/80 ring-1 ring-inset ring-white/15 backdrop-blur">
            {i + 1} / {places.length}
          </span>
          <button
            type="button"
            onClick={() => go(i - 1)}
            aria-label="Previous place"
            className="grid h-9 w-9 place-items-center rounded-full bg-ink/45 text-white ring-1 ring-inset ring-white/20 backdrop-blur transition hover:bg-ink/65 active:scale-95"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            onClick={() => go(i + 1)}
            aria-label="Next place"
            className="grid h-9 w-9 place-items-center rounded-full bg-ink/45 text-white ring-1 ring-inset ring-white/20 backdrop-blur transition hover:bg-ink/65 active:scale-95"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      )}

      {/* Scene headline — upper-centre, on the calm part of the scrim. */}
      {children}
    </div>
  )
}

export default function AskNepalHero() {
  const places = useHeroPlaces()
  const [query, setQuery] = useState('')
  const [result, setResult] = useState<AskResult | null>(null)
  const [openPlace, setOpenPlace] = useState<Destination | null>(null)
  const askRef = useRef<HTMLDivElement>(null)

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
      <HeroStage places={places} slim={!!result} onOpen={setOpenPlace}>
        {!result && (
          <div className="absolute inset-x-0 top-[16%] flex flex-col items-center px-4 text-center sm:top-[20%]">
            <h1
              className="max-w-3xl text-balance text-[clamp(1.9rem,5vw,3.25rem)] font-bold leading-[1.04] text-white drop-shadow-[0_2px_18px_rgba(0,0,0,0.45)]"
              style={{ fontFamily: 'Clash Display, Plus Jakarta Sans, sans-serif' }}
            >
              Tell us the trip — we’ll answer from real places
            </h1>
            <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-ink/40 px-3 py-1 text-[12.5px] font-semibold text-white/95 ring-1 ring-inset ring-white/15 backdrop-blur">
              <BadgeCheck size={13} className="text-white" aria-hidden /> Verified places only — no invented answers
            </p>
          </div>
        )}
      </HeroStage>

      {/* The Ask box floats as a raised panel bridging the photo and the page. */}
      <div ref={askRef} className="relative z-10 mx-auto -mt-12 w-full max-w-3xl px-4 sm:-mt-16 sm:px-6">
        <div className="rounded-token-xl border border-line bg-surface/95 p-4 shadow-lift backdrop-blur sm:p-5">
          <AskBar value={query} onChange={setQuery} onSubmit={submit} tone="dark" />

          {!result && (
            <div className="mt-4 flex flex-col items-center gap-3">
              <AskExamples examples={ASK_EXAMPLES} onPick={run} tone="dark" />
              <Link
                to="/explore"
                className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-muted underline-offset-4 hover:text-brand-600 hover:underline"
              >
                or browse all of Nepal
                <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* The answer board — grounded only in the real catalogue. */}
      {result && (
        <div className="relative z-10 mx-auto mt-4 max-w-5xl px-4 pb-4 sm:px-6">
          <div
            className="rounded-token-xl border border-line bg-surface p-4 shadow-lift sm:p-6"
            role="region"
            aria-live="polite"
            aria-label="Answer"
          >
            <AskResultBoard result={result} onFollowup={onFollowup} onReset={reset} />
          </div>
          <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[12px] text-faint">
            <Verified /> Catalogue facts are dated. Estimates aren’t live quotes — confirm before you book.
          </p>
        </div>
      )}

      {/* breathing room below the floating panel before the next section */}
      <div className="h-7 sm:h-9" />

      {openPlace && <HeroPlaceMap place={openPlace} onClose={() => setOpenPlace(null)} />}
    </section>
  )
}
