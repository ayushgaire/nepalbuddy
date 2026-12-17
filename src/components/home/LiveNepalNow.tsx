import { useEffect, useState } from 'react'
import { ExternalLink, Clock } from 'lucide-react'
import { useAsync } from '@/hooks/useAsync'
import { fetchWeather, weatherLabel, fetchAirQuality, aqiBand, nepalNow } from '@/lib/live'
import WeatherIcon from '@/components/WeatherIcon'

/* A live reading of real current conditions in Nepal, from public APIs:
   Open-Meteo (weather + air quality) and the device clock for Nepal time.
   Everything refreshes every 60s; the freshness stamp ticks every second and
   resets to "0s ago" on each successful fetch, so it only ever claims the age of
   a real reading. Weather and air quality are fetched independently — if one
   source is down the other still shows, and a missing value shows "—", never a
   made-up number (see lib/live.ts). */

const REFRESH_MS = 60_000

/** Force a re-render every second so the age stamp and clock stay current. */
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

function Tile({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex min-w-[150px] shrink-0 items-center gap-2.5 rounded-token-lg border border-line bg-paper px-3 py-2.5 sm:min-w-0">
      {children}
    </li>
  )
}

export default function LiveNepalNow() {
  const weather = useAsync(fetchWeather, REFRESH_MS)
  const air = useAsync(() => fetchAirQuality(), REFRESH_MS)
  useSecondTicker(weather.fetchedAt != null)

  const stamp =
    weather.fetchedAt != null
      ? `updated ${ageLabel(weather.fetchedAt)}`
      : weather.error
        ? 'source unreachable'
        : 'updating…'

  const np = nepalNow()
  const aqi = air.data?.usAqi ?? null
  const band = aqi != null ? aqiBand(aqi) : null

  return (
    <div className="overflow-hidden rounded-token-xl border border-line bg-surface">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-line px-4 py-2.5">
        <span className="inline-flex items-center gap-2 text-[12px] font-bold text-brand-700">
          <span className="relative flex h-2 w-2" aria-hidden>
            <span className="absolute inline-flex h-full w-full rounded-full bg-brand-500 opacity-70 motion-safe:animate-ping" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-500" />
          </span>
          Live in Nepal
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

      {weather.error && !weather.data ? (
        <p className="px-4 py-3 text-[13px] text-muted">
          Couldn’t reach the live services just now — we won’t show a made-up reading.{' '}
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
      ) : weather.data == null ? (
        <p className="px-4 py-3 text-[13px] text-faint">Fetching live conditions…</p>
      ) : (
        <ul className="flex gap-2.5 overflow-x-auto px-4 py-3 sm:grid sm:grid-cols-3 sm:overflow-visible lg:grid-cols-6">
          {/* Nepal time — computed from the clock, always correct */}
          <Tile>
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-500/10 text-brand-600">
              <Clock size={18} />
            </span>
            <div className="min-w-0">
              <p className="truncate text-[12.5px] font-bold text-ink">Nepal time</p>
              <p className="text-[11.5px] text-faint">UTC+5:45</p>
            </div>
            <p className="ml-auto text-[16px] font-extrabold tabular-nums text-ink">{np.time}</p>
          </Tile>

          {/* Kathmandu air quality */}
          <Tile>
            {band ? (
              <span
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-[13px] font-extrabold text-white"
                style={{ backgroundColor: band.color }}
                aria-hidden
              >
                {aqi != null ? Math.round(aqi) : '—'}
              </span>
            ) : (
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-ink/10 text-[12px] font-bold text-faint" aria-hidden>
                —
              </span>
            )}
            <div className="min-w-0">
              <p className="truncate text-[12.5px] font-bold text-ink">Air · Kathmandu</p>
              <p className="truncate text-[11.5px] text-faint">{band ? band.label : 'US AQI'}</p>
            </div>
          </Tile>

          {/* Weather in the main hubs */}
          {weather.data.map((c) => {
            const w = weatherLabel(c.code)
            return (
              <Tile key={c.name}>
                <WeatherIcon code={c.code} size={24} strokeWidth={1.75} className="shrink-0 text-muted" />
                <div className="min-w-0">
                  <p className="truncate text-[12.5px] font-bold text-ink">{c.name}</p>
                  <p className="truncate text-[11.5px] text-faint">{w.label}</p>
                </div>
                <p className="ml-auto text-[16px] font-extrabold tabular-nums text-ink">
                  {c.tempC != null ? Math.round(c.tempC) : '—'}°
                </p>
              </Tile>
            )
          })}
        </ul>
      )}
    </div>
  )
}
