import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ExternalLink, FileText, Phone, Plane, Sun, type LucideIcon } from 'lucide-react'
import WeatherIcon from '@/components/WeatherIcon'
import WidgetBoundary from '@/components/WidgetBoundary'
import { useAsync } from '@/hooks/useAsync'
import { fetchPointWeather, weatherLabel } from '@/lib/live'
import { SKY_LABEL, VIEWPOINTS, fetchMountainForecast, skyOf } from '@/lib/mountainView'
import { TRANSPORT_CHECKED, TRANSPORT_SOURCE } from '@/data/transport'

const REFRESH_MS = 10 * 60_000
const CITIES = [
  { name: 'Kathmandu', lat: 27.7172, lng: 85.324 },
  { name: 'Pokhara', lat: 28.2096, lng: 83.9856 },
]
const DHM = 'https://www.dhm.gov.np/'
const NTB_TIMS = 'https://ntb.gov.np/plan-your-trip/before-you-come/tims-card'
const NTB_RESTRICTED = 'https://ntb.gov.np/en/plan-your-trip/before-you-come/trekking-permit'
const AIRPORT = 'https://www.tiairport.com.np/arrival-information'

const clock = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kathmandu', hour: '2-digit', minute: '2-digit' })
const link = 'inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-hub-forest underline underline-offset-4'

async function fetchCities() {
  const readings = await Promise.all(CITIES.map((c) => fetchPointWeather(c.lat, c.lng)))
  return readings.map((r, i) => ({ ...r, name: CITIES[i].name }))
}

function External({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={link}>
      {children} <ExternalLink size={13} aria-hidden />
    </a>
  )
}

function Panel({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children: ReactNode }) {
  return (
    <div className="flex h-full flex-col rounded-2xl border border-hub-line bg-hub-surface/80 p-4">
      <Icon size={20} className="text-hub-forest" aria-hidden />
      <h3 className="mt-2 text-base font-bold text-hub-ink">{title}</h3>
      {children}
    </div>
  )
}

function Weather() {
  const now = useAsync(fetchCities, REFRESH_MS)
  const rise = useAsync(() => fetchMountainForecast(), 0)
  const at = now.fetchedAt ? clock.format(now.fetchedAt) : ''
  const sarangkot = VIEWPOINTS.findIndex((v) => v.slug === 'sarangkot')
  const tomorrow = rise.data?.days[1][sarangkot]
  const sky = tomorrow ? skyOf(tomorrow.cloud) : null

  return (
    <Panel icon={Sun} title="Weather">
      <div aria-live="polite">
        {now.data ? (
          <>
            <ul className="mt-2 space-y-1.5">
              {now.data.map((c) => (
                <li key={c.name} className="flex items-center gap-2 text-sm text-hub-ink">
                  <WeatherIcon code={c.code} size={18} className="shrink-0 text-hub-forest" aria-hidden />
                  <span className="font-semibold">{c.name}</span>
                  <span className="ml-auto whitespace-nowrap">
                    {c.tempC == null ? 'No reading' : `${Math.round(c.tempC)}°C`}, {weatherLabel(c.code).label.toLowerCase()}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-hub-muted">
              {now.error ? `Last reading ${at} Nepal time. Couldn’t refresh.` : `Live from Open-Meteo, checked ${at} Nepal time.`}
            </p>
          </>
        ) : now.loading ? (
          <p className="mt-2 text-sm text-hub-muted">Checking the weather…</p>
        ) : (
          <>
            <p className="mt-2 text-sm font-semibold text-hub-ink">Live weather is unavailable right now.</p>
            <button type="button" onClick={now.reload} className={link}>
              Try again
            </button>
          </>
        )}
      </div>

      <p className="mt-3 border-t border-hub-line pt-3 text-sm text-hub-ink">
        {tomorrow && sky
          ? `Sarangkot tomorrow: sunrise ${tomorrow.sunrise}, forecast ${SKY_LABEL[sky].toLowerCase()} (${tomorrow.cloud}% cloud).`
          : rise.loading
            ? 'Checking tomorrow’s sunrise…'
            : 'The Sarangkot sunrise forecast is unavailable right now.'}
      </p>
      <div className="mt-auto flex flex-wrap gap-x-4 pt-1">
        <Link to="/conditions" className={link}>
          More conditions
        </Link>
        <External href={DHM}>DHM forecasts</External>
      </div>
    </Panel>
  )
}

function Transport() {
  return (
    <Panel icon={Plane} title="Transport">
      <p className="mt-2 text-sm text-hub-ink">No live flight or road feed is connected. Check the day’s status with your airline or operator.</p>
      <p className="mt-2 text-xs text-hub-muted">
        Airline list checked {TRANSPORT_CHECKED} against{' '}
        <a href={TRANSPORT_SOURCE.url} target="_blank" rel="noopener noreferrer" className="underline">
          {TRANSPORT_SOURCE.label}
        </a>
        .
      </p>
      <div className="mt-auto flex flex-wrap gap-x-4 pt-1">
        <Link to="/getting-around" className={link}>
          Route options
        </Link>
        <External href={AIRPORT}>Kathmandu airport</External>
      </div>
    </Panel>
  )
}

function Permits() {
  return (
    <Panel icon={FileText} title="Permits">
      <p className="mt-2 text-sm text-hub-ink">Treks and restricted areas need permits. Which ones depends on your route.</p>
      <p className="mt-2 text-xs text-hub-muted">Our fees are indicative and can change. Confirm with the Nepal Tourism Board.</p>
      <div className="mt-auto flex flex-wrap gap-x-4 pt-1">
        <Link to="/permits" className={link}>
          Permit guide
        </Link>
        <External href={NTB_TIMS}>TIMS card</External>
        <External href={NTB_RESTRICTED}>Restricted areas</External>
      </div>
    </Panel>
  )
}

export default function NepalNow() {
  return (
    <section aria-labelledby="now-title" className="container-px py-10 lg:py-12">
      <div className="rounded-[22px] border border-hub-line bg-hub-soft p-4 sm:p-6">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.2fr)] lg:gap-6">
          <div>
            <p className="text-[13px] font-bold uppercase tracking-[0.18em] text-brand-600">On the ground</p>
            <h2 id="now-title" className="mt-2 font-display text-[30px] font-medium leading-tight text-hub-ink sm:text-[34px]">
              Nepal <em className="summit-italic">Right Now</em>
            </h2>
            <p className="mt-2 text-hub-muted">Check practical information for your route.</p>
            <a href="tel:1144" className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-full border border-hub-forest/30 bg-hub-surface px-4 text-sm font-bold text-hub-ink">
              <Phone size={15} aria-hidden /> Tourist Police 1144
            </a>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <WidgetBoundary label="Live weather" link={{ href: DHM, text: 'DHM forecasts' }} className="rounded-2xl">
              <Weather />
            </WidgetBoundary>
            <WidgetBoundary label="Transport guidance" link={{ href: TRANSPORT_SOURCE.url, text: 'CAAN operators' }} className="rounded-2xl">
              <Transport />
            </WidgetBoundary>
            <WidgetBoundary label="Permit guidance" link={{ href: NTB_TIMS, text: 'Nepal Tourism Board' }} className="rounded-2xl">
              <Permits />
            </WidgetBoundary>
          </div>
        </div>
      </div>
    </section>
  )
}
