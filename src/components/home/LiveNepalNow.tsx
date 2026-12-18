import { useEffect, useState } from 'react'
import { ExternalLink } from 'lucide-react'
import { useAsync } from '@/hooks/useAsync'
import { fetchWeather, weatherLabel } from '@/lib/live'
import WeatherIcon from '@/components/WeatherIcon'

/* A live reading of real current weather in Nepal's main hubs, from Open-Meteo.
   It refreshes automatically; the freshness stamp ticks every second and resets
   to "0s ago" on each successful fetch, so it only ever claims the age of a real
   reading. If the source can't be reached we say so and link to it — never a
   made-up number (see lib/live.ts). */

// Open-Meteo refreshes roughly every 15 min, so 2 min keeps the reading current
// without hammering a free public API. The stamp still ticks every second.
const REFRESH_MS = 2 * 60_000

/** Force a re-render every second so the age stamp stays current while mounted. */
function useSecondTicker(active: boolean): void {
  const [, force] = useState(0)
  useEffect(() => {
    if (!active) return
    const id = setInterval(() => force((n) => n + 1), 1000)
    return () => clearInterval(id)
  }, [active])
}

function ageLabel(since: number): string {
  const seconds = Math.max(0, Math.round((Date.now() - since) / 1000))
  if (seconds < 60) return `${seconds}s ago`
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  return `${Math.floor(minutes / 60)}h ago`
}

export default function LiveNepalNow() {
  const { data, error, fetchedAt } = useAsync(fetchWeather, REFRESH_MS)
  useSecondTicker(fetchedAt != null)

  const stamp =
    fetchedAt != null ? `updated ${ageLabel(fetchedAt)}` : error ? 'source unreachable' : 'updating…'

  return (
    <div className="mt-5 overflow-hidden rounded-token-xl border border-line bg-paper">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-line px-4 py-2.5">
        <span className="inline-flex items-center gap-2 text-[12px] font-bold text-brand-700">
          <span className="relative flex h-2 w-2" aria-hidden>
            <span className="absolute inline-flex h-full w-full rounded-full bg-brand-500 opacity-70 motion-safe:animate-ping" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-500" />
          </span>
          Live weather
        </span>
        <span className="text-[12px] tabular-nums text-faint">{stamp}</span>
        <a
          href="https://open-meteo.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="ml-auto inline-flex items-center gap-1 text-[11px] font-semibold text-faint transition hover:text-brand-600"
        >
          Open-Meteo <ExternalLink size={11} aria-hidden />
        </a>
      </div>

      {error && !data ? (
        <p className="px-4 py-3 text-[13px] text-muted">
          Couldn’t reach the weather service just now, so we won’t show a made-up reading.{' '}
          <a
            href="https://open-meteo.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-brand-600 hover:underline"
          >
            Check the source
          </a>
          .
        </p>
      ) : data == null ? (
        <p className="px-4 py-3 text-[13px] text-faint">Fetching live conditions…</p>
      ) : (
        <ul className="flex gap-2 overflow-x-auto px-4 py-3">
          {data.map((c) => {
            const w = weatherLabel(c.code)
            return (
              <li
                key={c.name}
                className="flex min-w-[150px] shrink-0 items-center gap-2.5 rounded-token-lg bg-surface px-3 py-2"
              >
                <WeatherIcon code={c.code} size={24} strokeWidth={1.75} className="shrink-0 text-muted" />
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-bold text-ink">{c.name}</p>
                  <p className="text-[11.5px] text-faint">{w.label}</p>
                </div>
                <p className="ml-auto text-[18px] font-extrabold tabular-nums text-ink">
                  {c.tempC != null ? Math.round(c.tempC) : '—'}°
                </p>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
