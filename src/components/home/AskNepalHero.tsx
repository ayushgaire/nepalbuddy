import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Compass } from 'lucide-react'
import { askNepal, ASK_EXAMPLES, type AskResult, type AskFollowup } from '@/lib/search'
import AskBar, { AskExamples } from '@/components/ask/AskBar'
import AskResultBoard from '@/components/ask/AskResultBoard'
import { Verified } from '@/components/trust/TrustChips'
import PrayerGarland from '@/components/home/PrayerGarland'

/* ── Concept A · "Ask Nepal" — the implemented home hero ──
   One calm, oversized question over a single authentic photo. Submitting renders
   the visual result board inline (no page round-trip, no chat paragraph), grounded
   only in the real catalogue. Browsing Nepal without AI stays one tap away.

   The LCP image reuses /images/everest-base-camp.jpg, which index.html preloads. */

const HERO_IMG = '/images/everest-base-camp.jpg'

export default function AskNepalHero() {
  const [query, setQuery] = useState('')
  const [result, setResult] = useState<AskResult | null>(null)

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
      {/* photo stage — tall and inviting when idle, a slim band once answered */}
      <div
        className={
          'relative flex w-full items-center justify-center overflow-hidden bg-ink transition-[height] duration-500 ' +
          (result ? 'h-[34vh] min-h-[220px]' : 'h-[80vh] min-h-[560px] lg:max-h-[860px]')
        }
      >
        <img
          src={HERO_IMG}
          alt="The Himalaya above Everest Base Camp, Nepal"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover object-[center_42%]"
        />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-ink/60 via-ink/40 to-ink/80" />
        {/* a soft vignette behind the copy so the headline stays readable over snow */}
        {!result && (
          <div
            aria-hidden
            className="absolute inset-0"
            style={{ background: 'radial-gradient(60% 55% at 50% 45%, rgba(11,16,27,0.5), transparent 72%)' }}
          />
        )}

        {/* lung ta — a prayer-flag garland strung across the top, the traditional
            Nepali welcome. Hung just below the fixed header so it frames the photo
            and clears the Ask bar — a brand motif, not clutter. */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-[60px] z-[6] sm:top-[64px]">
          <PrayerGarland count={30} />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-3xl px-5 text-center sm:px-6">
          {!result && (
            <>
              <p className="mb-5 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[12.5px] font-semibold text-white/90 ring-1 ring-inset ring-white/25 backdrop-blur">
                <Compass size={14} /> Only verified places — no invented answers
              </p>
              <h1
                className="text-balance text-[clamp(2.4rem,6vw,4.25rem)] font-semibold leading-[1.02] text-white"
                style={{ fontFamily: 'Clash Display, Plus Jakarta Sans, sans-serif' }}
              >
                Ask Nepal, get a real answer
              </h1>
              <p className="mx-auto mt-4 max-w-xl text-balance text-[15.5px] leading-relaxed text-white/85 sm:text-[17px]">
                Describe the trip you want. We’ll answer from NepalBuddy’s own verified catalogue —
                places, seasons and honest cost estimates, never a made-up one.
              </p>
            </>
          )}

          <div className={result ? 'mx-auto max-w-2xl' : 'mt-7'}>
            <AskBar value={query} onChange={setQuery} onSubmit={submit} tone="light" />
          </div>

          {!result && (
            <div className="mt-5 flex flex-col items-center gap-4">
              <AskExamples examples={ASK_EXAMPLES} onPick={run} tone="light" />
              <Link
                to="/explore"
                className="text-[13.5px] font-semibold text-white/80 underline-offset-4 hover:text-white hover:underline"
              >
                or browse all of Nepal →
              </Link>
            </div>
          )}
        </div>

        {/* a single, quiet nod to prayer flags at the photo's base — not decoration */}
        <div aria-hidden className="nb-flag-seam absolute inset-x-0 bottom-0 opacity-80" />
      </div>

      {/* the answer board — a white sheet that lifts over the photo's lower edge */}
      {result && (
        <div className="relative z-20 mx-auto -mt-10 max-w-5xl px-4 pb-2 sm:px-6">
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
    </section>
  )
}
