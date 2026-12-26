import { CloudSun, Droplets, Wind } from 'lucide-react'
import WeatherIcon from '@/components/WeatherIcon'
import { hasCoords } from '@/components/map/mapSafety'
import type { Destination } from '@/data/types'
import { useAsync } from '@/hooks/useAsync'
import { fetchPointWeather, weatherLabel } from '@/lib/live'

/** Current weather at one destination, or an honest "unavailable" with a source. */
export default function LiveWeatherCard({ dest }: { dest: Destination }) {
  const weather = useAsync(
    () => (hasCoords(dest) ? fetchPointWeather(dest.lat, dest.lng) : Promise.reject(new Error('no-coords'))),
    10 * 60_000,
  )

  return (
    <div className="flex items-center gap-4 rounded-2xl border border-ink-900/[0.06] bg-white p-5">
      {weather.loading && !weather.data ? (
        <p className="text-sm text-ink-400">Loading live weather…</p>
      ) : weather.error || !weather.data ? (
        <div className="flex items-start gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-sky-500/10 text-sky-600">
            <CloudSun size={22} />
          </span>
          <p className="text-sm text-ink-500">
            Live weather is unavailable right now.{' '}
            <a
              href="https://www.dhm.gov.np/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold underline"
            >
              Nepal weather office
            </a>
          </p>
        </div>
      ) : (
        <>
          <WeatherIcon code={weather.data.code} size={36} className="text-sky-600" strokeWidth={1.75} />
          <div>
            <p className="text-3xl font-extrabold text-ink-900">
              {weather.data.tempC != null ? Math.round(weather.data.tempC) : '—'}°C
            </p>
            <p className="text-sm font-medium text-ink-600">{weatherLabel(weather.data.code).label} · right now</p>
            <p className="mt-1 flex items-center gap-3 text-xs text-ink-500">
              {weather.data.wind != null && (
                <span className="inline-flex items-center gap-1">
                  <Wind size={12} /> {Math.round(weather.data.wind)} km/h
                </span>
              )}
              {weather.data.humidity != null && (
                <span className="inline-flex items-center gap-1">
                  <Droplets size={12} /> {Math.round(weather.data.humidity)}%
                </span>
              )}
            </p>
          </div>
        </>
      )}
    </div>
  )
}
