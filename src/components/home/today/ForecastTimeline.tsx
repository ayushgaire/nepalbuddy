import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ExternalLink, CloudOff } from 'lucide-react'
import WeatherIcon from '@/components/WeatherIcon'
import type { ForecastView, TodayForecast } from '@/lib/today'

function ageLabel(since: number): string {
  const s = Math.max(0, Math.round((Date.now() - since) / 1000))
  if (s < 60) return `${s}s ago`
  const m = Math.floor(s / 60)
  if (m < 60) return `${m}m ago`
  return `${Math.floor(m / 60)}h ago`
}

/** Re-render on an interval so the freshness stamp stays current while mounted. */
function useTicker(ms: number): void {
  const [, force] = useState(0)
  useEffect(() => {
    const id = setInterval(() => force((n) => n + 1), ms)
    return () => clearInterval(id)
  }, [ms])
}

/** A slim brass hairline used to separate groups within the strip. */
function Sep() {
  return <span aria-hidden className="hidden h-5 w-px bg-brass-500/35 sm:block" />
}

/** The live forecast as a single compact strip: freshness on the left, up to
 *  three daytime slots in the middle, and the hourly-forecast and official
 *  advisory links on the right. Stale, unavailable and next-day states are all
 *  preserved; links wrap on narrow screens. */
export default function ForecastTimeline({
  view,
  forecast,
  stale,
}: {
  view: ForecastView
  forecast: TodayForecast | null
  stale: boolean
}) {
  useTicker(1000)

  const stamp = forecast
    ? `${stale ? 'last updated' : 'updated'} ${ageLabel(forecast.fetchedAt)}`
    : 'updating…'

  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-3 py-1 text-ink">
      {/* Freshness */}
      <span className="inline-flex items-center gap-2">
        <span className="relative flex h-2 w-2" aria-hidden>
          {!stale && (
            <span className="absolute inline-flex h-full w-full rounded-full bg-brand-500 opacity-70 motion-safe:animate-ping" />
          )}
          <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-500" />
        </span>
        <span className="text-[13px] font-bold text-brand-700">
          {view.nextDay ? "Tomorrow's outlook" : "Today's forecast"}
        </span>
        <span className="text-[12px] tabular-nums text-faint">{stamp}</span>
      </span>

      <Sep />

      {/* Slots, or the unavailable notice */}
      {!view.available ? (
        <span className="inline-flex items-center gap-2 text-[13px] text-muted">
          <CloudOff size={15} className="shrink-0 text-faint" aria-hidden />
          Forecast unavailable right now
          {forecast && (
            <>
              {' — '}
              <a
                href={forecast.source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-brand-600 hover:underline"
              >
                check {forecast.source.label}
              </a>
            </>
          )}
        </span>
      ) : (
        <ul className="flex flex-wrap items-center gap-x-5 gap-y-2">
          {view.slots.map((s) => (
            <li key={s.time} className="inline-flex items-center gap-2">
              <WeatherIcon code={s.code} size={20} strokeWidth={1.75} className="text-muted" />
              <span className="text-[13px] font-medium tabular-nums text-muted">{s.label}</span>
              <span className="text-[14px] font-bold tabular-nums text-ink">
                {s.tempC != null ? `${Math.round(s.tempC)}°C` : '—'}
              </span>
            </li>
          ))}
        </ul>
      )}

      {/* Links */}
      <span className="ml-auto inline-flex flex-wrap items-center gap-x-5 gap-y-2">
        <Link
          to="/conditions"
          className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-brand-600 transition hover:text-brand-700"
        >
          Hourly forecast <ExternalLink size={12} aria-hidden />
        </Link>
        {forecast?.advisory && (
          <>
            <Sep />
            <a
              href={forecast.advisory.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-brand-600 transition hover:text-brand-700"
              title={`${forecast.advisory.label} (official source)`}
            >
              Official advisories <ExternalLink size={12} aria-hidden />
            </a>
          </>
        )}
      </span>
    </div>
  )
}
