import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Map, MapPin, ChevronDown } from 'lucide-react'
import { askNepal, ASK_EXAMPLES, type AskResult, type AskFollowup } from '@/lib/search'
import AskBar, { AskExamples } from '@/components/ask/AskBar'
import AskResultBoard from '@/components/ask/AskResultBoard'
import { getDestination } from '@/data/destinations'
import { localImage } from '@/lib/images'
import type { Destination } from '@/data/types'
import SmartImage from '@/components/SmartImage'
import HeroPlaceMap from '@/components/home/HeroPlaceMap'

export default function AskNepalHero() {
  const place = getDestination('everest-base-camp')!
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
        <SmartImage
          src={localImage(place.slug) ?? place.image}
          alt="Dawn over Everest and the snow-covered peaks of the Khumbu"
          eager
          className="absolute inset-0 -z-20 h-full w-full"
          imgClassName="motion-safe:animate-ken-burns"
        />
        {/* Deep base scrim for legibility; a whisper at the top keeps the nav readable */}
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-black/95 via-black/50 to-black/10" />
        <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-32 bg-gradient-to-b from-black/45 to-transparent" />

        <div className="container-px w-full pb-14 pt-28 text-white sm:pb-20">
          <p className="eyebrow-luxe mb-4 motion-safe:animate-fade-up">
            <span className="font-deva text-[15px] tracking-normal">नमस्ते</span>
            <span aria-hidden className="h-3 w-px bg-brass-300/50" /> Welcome to Nepal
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
            Treks, cities, safaris and the small print — planned from the moment you land to the day you leave.
          </p>
          <div
            className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3 motion-safe:animate-fade-up"
            style={{ animationDelay: '250ms' }}
          >
            <Link to="/plan" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-brass-500 px-6 text-sm font-bold text-ink shadow-lift transition hover:bg-brass-300">
              Build my trip <ArrowRight size={17} />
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
            <MapPin size={14} /> Everest Base Camp · Khumbu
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
