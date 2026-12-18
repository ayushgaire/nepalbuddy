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
      <div className="relative isolate flex min-h-[22rem] items-end overflow-hidden bg-ink sm:min-h-[30rem]">
        <SmartImage
          src={localImage(place.slug) ?? place.image}
          alt="Everest and the snow-covered peaks of the Khumbu"
          eager
          className="absolute inset-0 -z-20 h-full"
        />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-black/90 via-black/30 to-black/5" />
        <div className="container-px w-full pb-8 pt-24 text-white sm:pb-12">
          <h1 className="font-display text-4xl font-bold leading-none sm:text-6xl lg:text-7xl">Plan your Nepal trip.</h1>
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link to="/plan" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-5 text-sm font-bold text-ink hover:bg-brand-100">
              Build my trip <ArrowRight size={17} />
            </Link>
            <Link to="/explore?view=map" className="inline-flex min-h-12 items-center gap-2 text-sm font-bold underline-offset-4 hover:underline">
              <Map size={17} /> Explore the map
            </Link>
          </div>
          <button type="button" onClick={() => setOpenPlace(place)} className="mt-5 inline-flex min-h-10 items-center gap-1.5 text-xs font-semibold text-white/95 hover:underline">
            <MapPin size={14} /> Everest Base Camp · Khumbu
          </button>
        </div>
      </div>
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
