import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Map, MapPin } from 'lucide-react'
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
      <div className="relative isolate flex min-h-[32rem] items-end overflow-hidden bg-ink sm:min-h-[40rem] lg:min-h-[82vh]">
        <SmartImage
          src={localImage(place.slug) ?? place.image}
          alt="Everest and the snow-covered peaks of the Khumbu"
          eager
          className="absolute inset-0 -z-20 h-full w-full"
          imgClassName="motion-safe:animate-ken-burns"
        />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-black/90 via-black/45 to-black/10" />
        <div className="container-px w-full pb-10 pt-28 text-white sm:pb-14">
          <p className="eyebrow-luxe mb-4">
            <span className="font-deva text-[15px] tracking-normal">नमस्ते</span>
            <span aria-hidden className="h-3 w-px bg-brass-300/50" /> Welcome to Nepal
          </p>
          <h1 className="h-luxe max-w-3xl text-5xl leading-[0.98] sm:text-6xl lg:text-7xl">
            Where the Himalaya <em className="not-italic text-brass-300">begins.</em>
          </h1>
          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-white/80 sm:text-base">
            Treks, cities, safaris and the small print — planned from the moment you land to the day you leave.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link to="/plan" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-brass-500 px-6 text-sm font-bold text-ink transition hover:bg-brass-300">
              Build my trip <ArrowRight size={17} />
            </Link>
            <Link to="/explore?view=map" className="inline-flex min-h-12 items-center gap-2 text-sm font-bold text-white/90 underline-offset-4 hover:underline">
              <Map size={17} /> Explore the map
            </Link>
          </div>
          <button type="button" onClick={() => setOpenPlace(place)} className="mt-5 inline-flex min-h-10 items-center gap-1.5 text-xs font-semibold text-white/95 hover:underline">
            <MapPin size={14} /> Everest Base Camp · Khumbu
          </button>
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
