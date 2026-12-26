import { useState } from 'react'
import { CloudSun, Droplets, RotateCw, Wind } from 'lucide-react'
import WeatherIcon from '@/components/WeatherIcon'
import { hasCoords } from '@/components/map/mapSafety'
import type { Destination } from '@/data/types'
import { useAsync } from '@/hooks/useAsync'
import { fetchPointWeather, weatherLabel } from '@/lib/live'
import { ExternalTextLink, card, textLink } from './ui'

const DHM = 'https://www.dhm.gov.np/'
const clock = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kathmandu', hour: '2-digit', minute: '2-digit' })

/** Current weather at one destination, or an honest "unavailable" with a source. */
export default function LiveWeatherCard({ dest }: { dest: Destination }) {
  const weather = useAsync(
    () => (hasCoords(dest) ? fetchPointWeather(dest.lat, dest.lng) : Promise.reject(new Error('no-coords'))),
    10 * 60_000,
  )
  const reading = weather.error ? null : weather.data
  const [retried, setRetried] = useState(false)

  return (
    <div className={`${card} p-5`} aria-live="polite">
      <h3 className="text-base font-bold text-hub-ink">Weather now</h3>
      {reading ? (
        <>
          <div className="mt-3 flex items-center gap-4">
            <WeatherIcon code={reading.code} size={40} className="text-hub-forest" strokeWidth={1.75} />
            <div>
              <p className="font-display text-4xl leading-none text-hub-ink">
                {reading.tempC != null ? `${Math.round(reading.tempC)}°C` : '—'}
              </p>
              <p className="mt-1 text-sm font-semibold text-hub-muted">
                {weatherLabel(reading.code).label}
                {reading.feelsC != null && ` · feels like ${Math.round(reading.feelsC)}°C`}
              </p>
            </div>
          </div>
          <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-hub-muted">
            {reading.wind != null && (
              <span className="inline-flex items-center gap-1.5">
                <Wind size={14} aria-hidden /> Wind {Math.round(reading.wind)} km/h
              </span>
            )}
            {reading.humidity != null && (
              <span className="inline-flex items-center gap-1.5">
                <Droplets size={14} aria-hidden /> Humidity {Math.round(reading.humidity)}%
              </span>
            )}
          </p>
          <p className="mt-3 text-xs text-hub-muted">
            Open-Meteo{weather.fetchedAt ? `, fetched ${clock.format(weather.fetchedAt)} Nepal time` : ''}
          </p>
        </>
      ) : weather.loading && !retried ? (
        <p className="mt-3 text-sm text-hub-muted">Loading live weather…</p>
      ) : (
        <>
          <p className="mt-3 flex items-start gap-2 text-sm text-hub-muted">
            <CloudSun size={18} className="shrink-0" aria-hidden />
            {weather.loading ? 'Checking again…' : 'Live weather is unavailable right now.'}
          </p>
          <div className="flex flex-wrap gap-x-5">
            <button
              type="button"
              onClick={() => {
                setRetried(true)
                weather.reload()
              }}
              className={textLink}
            >
              <RotateCw size={13} aria-hidden /> Retry
            </button>
            <ExternalTextLink href={DHM}>Nepal weather office</ExternalTextLink>
          </div>
        </>
      )}
    </div>
  )
}
