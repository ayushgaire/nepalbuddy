import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ExternalLink, CloudOff } from 'lucide-react'
import WeatherIcon from '@/components/WeatherIcon'
import { weatherLabel } from '@/lib/live'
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
    <div className="mt-5 overflow-hidden rounded-token-xl border border-line bg-paper">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-line px-4 py-2.5">
        <span className="inline-flex items-center gap-2 text-[12px] font-bold text-brand-700">
          <span className="relative flex h-2 w-2" aria-hidden>
            {!stale && (
              <span className="absolute inline-flex h-full w-full rounded-full bg-brand-500 opacity-70 motion-safe:animate-ping" />
            )}
            <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-500" />
          </span>
          {view.nextDay ? "Tomorrow's outlook" : "Today's forecast"}
        </span>
        <span className="text-[12px] tabular-nums text-faint">{stamp}</span>
        <Link
          to="/conditions"
          className="ml-auto inline-flex items-center gap-1 text-[11.5px] font-semibold text-brand-600 transition hover:text-brand-700"
        >
          Hourly forecast <ExternalLink size={11} aria-hidden />
        </Link>
      </div>

      {!view.available ? (
        <p className="flex items-center gap-2 px-4 py-3 text-[13px] text-muted">
          <CloudOff size={15} className="shrink-0 text-faint" aria-hidden />
          Forecast unavailable right now — the picks below still apply.{' '}
          {forecast && (
            <a
              href={forecast.source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-brand-600 hover:underline"
            >
              Check {forecast.source.label}
            </a>
          )}
        </p>
      ) : (
        <ul className="flex gap-2 overflow-x-auto px-4 py-3">
          {view.slots.map((s) => {
            const w = weatherLabel(s.code)
            return (
              <li
                key={s.time}
                className="flex min-w-[112px] shrink-0 flex-col items-center gap-1 rounded-token-lg bg-surface px-3 py-2 text-center"
              >
                <span className="text-[12px] font-semibold tabular-nums text-muted">{s.label}</span>
                <WeatherIcon code={s.code} size={26} strokeWidth={1.75} className="text-muted" />
                <span className="text-[17px] font-extrabold tabular-nums text-ink">
                  {s.tempC != null ? `${Math.round(s.tempC)}°` : '—'}
                </span>
                <span className="text-[11px] text-faint">{w.label}</span>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
