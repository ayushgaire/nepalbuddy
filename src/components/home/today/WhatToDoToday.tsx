import { useEffect, useMemo, useState } from 'react'
import { TODAY_REGIONS, DEFAULT_REGION_KEY, regionByKey } from '@/data/today'
import { nepalParts, forecastView, isWet, pickActivities } from '@/lib/today'
import { useToday } from './useToday'
import ForecastTimeline from './ForecastTimeline'
import TodayCard from './TodayCard'
import TodayMapPreview from './TodayMapPreview'

/* "What to do today" — a compact Nepalese travel-journal section. It leads with a
   live forecast for the selected region, then two season- and weather-aware picks
   beside a local map. Everything live comes from the cached /api/today function;
   the picks are re-evaluated against Nepal-local time on every refresh, so no
   season word is hardcoded. The selected region survives background refreshes. */

/** A restrained carved-lattice corner (Newari ankhijhyal motif), drawn once in
 *  the upper-right. Decorative only: aria-hidden and ignored by pointer events. */
function WoodCorner() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 120 120"
      className="pointer-events-none absolute right-0 top-0 hidden h-28 w-28 text-[#8a5a2b] md:block"
    >
      <g fill="none" stroke="currentColor" strokeWidth="1.4" opacity="0.5">
        {[0, 20, 40, 60, 80, 100].map((d) => (
          <line key={`a${d}`} x1={d} y1="0" x2="120" y2={120 - d} />
        ))}
        {[0, 20, 40, 60, 80, 100].map((d) => (
          <line key={`b${d}`} x1="120" y1={d} x2={d} y2="0" />
        ))}
      </g>
    </svg>
  )
}

export default function WhatToDoToday() {
  const [regionKey, setRegionKey] = useState(DEFAULT_REGION_KEY)
  const region = regionByKey(regionKey)
  const { forecast, loading, stale } = useToday(regionKey)

  const nepal = nepalParts()
  const view = useMemo(() => forecastView(forecast, nepal), [forecast, nepal.ymd, nepal.hour])
  const wet = isWet(view)
  // Stable within a Nepal-local day and weather bucket; rotates on a new day.
  const picks = useMemo(
    () => pickActivities(region, nepal, wet),
    [region, nepal.ymd, nepal.month, wet],
  )

  // One selection shared by the rows and the map; reset when the picks change.
  const [activeSlug, setActiveSlug] = useState<string | null>(picks[0]?.slug ?? null)
  useEffect(() => {
    setActiveSlug((prev) => (picks.some((p) => p.slug === prev) ? prev : picks[0]?.slug ?? null))
  }, [picks])

  return (
    <section className="relative overflow-hidden border-y border-line bg-surface py-10 sm:py-12">
      <div aria-hidden className="nb-lokta pointer-events-none absolute inset-0" />
      <WoodCorner />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="min-w-0">
          <div className="flex items-center gap-3">
            <span className="eyebrow-luxe">Nepal right now</span>
            <span aria-hidden className="h-px w-16 bg-brass-500/45 sm:w-24" />
          </div>
          <h2 className="mt-2 text-balance h-luxe text-[30px] leading-[1.05] text-ink-900 sm:text-[42px]">
            What to do today
          </h2>
          <p lang="ne" className="mt-1 h-luxe text-[16px] text-muted sm:text-[18px]">
            आज कहाँ जाने?
          </p>
        </div>

        {/* Compact local-briefing strip: region selector + the live forecast in one row */}
        <div className="brass-rule my-5" />
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:gap-4">
          <div
            role="group"
            aria-label="Choose a region"
            className="flex flex-wrap gap-1 self-start rounded-full border border-line bg-paper p-1"
          >
            {TODAY_REGIONS.map((r) => {
              const active = r.key === regionKey
              return (
                <button
                  key={r.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setRegionKey(r.key)}
                  className={
                    'rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-1 focus-visible:ring-offset-paper ' +
                    (active ? 'bg-brand-500 text-white shadow-sm' : 'text-muted hover:text-ink')
                  }
                >
                  {r.name}
                </button>
              )
            })}
          </div>
          <span aria-hidden className="hidden h-6 w-px shrink-0 bg-brass-500/35 md:block" />
          <div className="min-w-0 flex-1">
            <ForecastTimeline view={view} forecast={forecast} stale={stale} />
          </div>
        </div>
        <div className="brass-rule mt-5" />

        {/* Recommendations (≈60%) + map (≈40%) */}
        {picks.length > 0 ? (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-5 lg:gap-8">
            <div className="divide-y divide-line lg:col-span-3">
              {picks.map((a, i) => (
                <TodayCard
                  key={a.slug}
                  activity={a}
                  index={i + 1}
                  selected={a.slug === activeSlug}
                  onActivate={() => setActiveSlug(a.slug)}
                />
              ))}
            </div>
            <div className="lg:col-span-2">
              <TodayMapPreview
                region={region}
                picks={picks}
                selectedSlug={activeSlug}
                onSelect={setActiveSlug}
              />
            </div>
          </div>
        ) : (
          <p className="mt-6 rounded-token-xl border border-line bg-paper px-4 py-6 text-center text-[14px] text-muted">
            {loading
              ? 'Finding good picks for today…'
              : 'No standout picks for this region today — try another region above.'}
          </p>
        )}
      </div>
    </section>
  )
}
