import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { CalendarDays, Clock, Coins, Phone, ArrowUpRight, Thermometer } from 'lucide-react'
import { useAsync } from '@/hooks/useAsync'
import { fetchPointWeather, forexOnce, nepalNow, offsetLabel, weatherLabel } from '@/lib/live'
import WeatherIcon from '@/components/WeatherIcon'
import RupeeConverter from '@/components/tools/RupeeConverter'
import { CURATED_EVENTS, FESTIVALS } from '@/data/events'

const KATHMANDU = { lat: 27.7172, lng: 85.324 }
const calendar = [...FESTIVALS, ...CURATED_EVENTS].sort((a, b) => a.date.localeCompare(b.date))
const nepalDay = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kathmandu' })

function useNepalClock() {
  const [now, setNow] = useState(nepalNow)
  useEffect(() => {
    const t = window.setInterval(() => setNow(nepalNow()), 20_000)
    return () => window.clearInterval(t)
  }, [])
  return now
}

function nextEvent() {
  const today = nepalDay.format(new Date())
  const e = calendar.find((x) => x.date >= today)
  if (!e) return null
  const days = Math.round((Date.parse(e.date) - Date.parse(today)) / 86_400_000)
  const when = 'tentative' in e && e.tentative ? 'Date to be confirmed' : days === 0 ? 'Today' : days === 1 ? 'Tomorrow' : `In ${days} days`
  return { name: e.name, when }
}

/* A dashboard, not an article: five things a traveller checks, live where a
   live source exists. Each tile opens the page that has the rest. */
export default function RightNow() {
  const clock = useNepalClock()
  const weather = useAsync(() => fetchPointWeather(KATHMANDU.lat, KATHMANDU.lng), 30 * 60_000)
  // A tile whose live source is down is left out rather than shown as
  // "unavailable", which reads as a broken site. Nepal right now still has
  // the full page with its sources.
  const rates = useAsync(forexOnce)
  const weatherDown = Boolean(weather.error && !weather.data)
  const ratesDown = Boolean(rates.error && !rates.data)
  const event = nextEvent()

  return (
    <section aria-label="Nepal right now" className="container-px relative z-10 -mt-px py-6 sm:py-8">
      <p className="mb-3 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-faint">
        <span className="relative flex h-2 w-2" aria-hidden>
          <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-70 motion-safe:animate-ping" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
        </span>
        Nepal right now
      </p>
      <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-[1fr_1fr_1.7fr_1.2fr_1fr]">
        <Tile to="/conditions" icon={<Clock size={15} />} label="Time in Nepal">
          <p className="text-[26px] font-bold tabular-nums leading-none">{clock.time}</p>
          <p className="mt-1.5 text-[12px] text-muted">{offsetLabel(clock.diffH)}</p>
        </Tile>

        {!weatherDown && (
        <Tile to="/conditions" icon={<Thermometer size={15} />} label="Kathmandu now">
          {weather.data && weather.data.tempC != null ? (
            <>
              <p className="flex items-center gap-2 text-[26px] font-bold tabular-nums leading-none">
                <WeatherIcon code={weather.data.code} size={22} className="text-brass-500" aria-hidden />
                {Math.round(weather.data.tempC)}°
              </p>
              <p className="mt-1.5 text-[12px] text-muted">{weatherLabel(weather.data.code).label} · Open-Meteo</p>
            </>
          ) : (
            <p className="text-[13px] text-muted">Loading…</p>
          )}
        </Tile>
        )}

        {!ratesDown && (
          <div className="col-span-2 rounded-token-xl border border-line bg-surface p-3.5 lg:col-span-1">
            <p className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-faint">
              <Coins size={15} className="text-brand-600" aria-hidden /> Rupee converter
            </p>
            <RupeeConverter />
          </div>
        )}

        <Tile to="/events" icon={<CalendarDays size={15} />} label="Next on">
          {event ? (
            <>
              <p className="text-[17px] font-bold leading-tight">{event.name}</p>
              <p className="mt-1.5 text-[12px] font-semibold text-brand-600">{event.when}</p>
            </>
          ) : (
            <p className="text-[13px] text-muted">See the calendar</p>
          )}
        </Tile>

        <a href="tel:1144" className="group flex flex-col justify-between rounded-token-xl bg-ink-900 p-3.5 text-white transition hover:bg-ink-800">
          <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-white/60">
            <Phone size={15} aria-hidden /> Need help?
          </p>
          <div>
            <p className="text-[26px] font-bold tabular-nums leading-none">1144</p>
            <p className="mt-1.5 text-[12px] text-white/70">Tourist Police · tap to call</p>
          </div>
        </a>
      </div>
    </section>
  )
}

function Tile({ to, icon, label, children }: { to: string; icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <Link to={to} className="group relative flex min-h-[7.5rem] flex-col justify-between rounded-token-xl border border-line bg-surface p-3.5 text-ink-900 transition hover:-translate-y-0.5 hover:shadow-card">
      <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-faint">
        <span className="text-brand-600">{icon}</span> {label}
      </p>
      <div>{children}</div>
      <ArrowUpRight size={15} className="absolute right-3 top-3 text-faint transition group-hover:text-brand-600" aria-hidden />
    </Link>
  )
}
