import { useMemo, useState } from 'react'
import { Sun, ShieldAlert } from 'lucide-react'
import { TODAY_REGIONS, DEFAULT_REGION_KEY, regionByKey } from '@/data/today'
import { nepalParts, forecastView, isWet, pickActivities } from '@/lib/today'
import { useToday } from './useToday'
import ForecastTimeline from './ForecastTimeline'
import TodayCard from './TodayCard'
import TodayMapPreview from './TodayMapPreview'

/* "What to do today" — replaces the old "Nepal in <month>" strip. It leads with a
   live forecast for the selected region, then two season- and weather-aware picks
   and a map. Everything live comes from the cached /api/today function; the picks
   are re-evaluated against Nepal-local time on every refresh, so no season word is
   hardcoded. The selected region and scroll position survive background refreshes. */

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

  return (
    <section className="border-y border-line bg-surface py-10 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
          <div className="min-w-0">
            <p className="eyebrow-luxe mb-2">
              <Sun size={15} /> Nepal right now
            </p>
            <h2 className="text-balance h-luxe text-[30px] leading-tight text-ink-900 sm:text-[40px]">
              What to do today
            </h2>
          </div>

          <div
            role="group"
            aria-label="Choose a region"
            className="flex flex-wrap gap-1.5 rounded-full border border-line bg-paper p-1"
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
                    'rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition ' +
                    (active
                      ? 'bg-brand-500 text-white shadow-sm'
                      : 'text-muted hover:text-ink')
                  }
                >
                  {r.name}
                </button>
              )
            })}
          </div>
        </div>

        <ForecastTimeline view={view} forecast={forecast} stale={stale} />

        {forecast?.advisory && (
          <p className="mt-2 inline-flex items-center gap-1.5 text-[12px] text-faint">
            <ShieldAlert size={13} aria-hidden />
            Weather advisories:{' '}
            <a
              href={forecast.advisory.url}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-muted underline-offset-2 hover:text-ink hover:underline"
            >
              {forecast.advisory.label}
            </a>{' '}
            (official source)
          </p>
        )}

        {picks.length > 0 ? (
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
            {picks.map((a) => (
              <TodayCard key={a.slug} activity={a} />
            ))}
          </div>
        ) : (
          <p className="mt-6 rounded-token-xl border border-line bg-paper px-4 py-6 text-center text-[14px] text-muted">
            {loading ? 'Finding good picks for today…' : 'No standout picks for this region today — try another region above.'}
          </p>
        )}

        {picks.length > 0 && <TodayMapPreview region={region} picks={picks} />}
      </div>
    </section>
  )
}
