import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import {
  Clock, Cloud, Coins, Activity, AlertTriangle, ExternalLink, RefreshCw, Wind, Droplets,
} from 'lucide-react'
import { useAsync } from '@/hooks/useAsync'
import {
  fetchWeather, fetchForex, fetchQuakes, fetchAlerts,
  weatherLabel, nepalNow, offsetLabel,
} from '@/lib/live'
import WeatherIcon from '@/components/WeatherIcon'
import WidgetBoundary from '@/components/WidgetBoundary'
import MountainView from '@/components/home/MountainView'
import Seo from '@/components/Seo'
import { ROUTE_META } from '@/lib/routeMeta'

const RED = '#8f564b'
const INK = '#16213b'

export default function ConditionsPage() {
  return (
    <div className="min-h-screen bg-paper pt-16 text-[#16213b]">
      <Seo {...ROUTE_META['/conditions']} />
      {/* header */}
      <div className="border-b border-line bg-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <p className="mb-2 inline-flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.18em] text-brand-500">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-500 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-500" />
            </span>
            Live · official sources
          </p>
          <h1
            className="text-3xl font-extrabold sm:text-5xl"
            style={{ fontFamily: 'Fraunces, Georgia, Cambria, serif' }}
          >
            Nepal right now
          </h1>
          <p className="mt-2 max-w-2xl text-[15px] text-[#55607a]">
            Local time, live weather, today's exchange rates and the latest safety
            alerts — pulled straight from official sources and refreshed automatically.
          </p>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-4 px-4 py-8 sm:px-6 lg:grid-cols-3 lg:px-8">
        <LocalTime />
        <Weather />
        <Currency />
        <Conditions />
      </div>
      <WidgetBoundary label="The sunrise forecast">
        <MountainView />
      </WidgetBoundary>
    </div>
  )
}

/* ─────────────── shared card shell ─────────────── */
function Card({
  icon: Icon,
  title,
  source,
  sourceUrl,
  className = '',
  children,
}: {
  icon: typeof Clock
  title: string
  source?: string
  sourceUrl?: string
  className?: string
  children: ReactNode
}) {
  return (
    <section className={`flex flex-col rounded-3xl border border-line bg-white p-6 ${className}`}>
      <div className="mb-4 flex items-center gap-2">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-500/10 text-brand-500">
          <Icon size={18} />
        </span>
        <h2 className="text-[16px] font-bold">{title}</h2>
      </div>
      <div className="flex-1">{children}</div>
      {source && (
        <a
          href={sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-1 text-[11px] font-semibold text-[#9aa3b8] transition hover:text-brand-500"
        >
          Source: {source} <ExternalLink size={11} />
        </a>
      )}
    </section>
  )
}

function Loading() {
  return <p className="text-[13px] text-[#9aa3b8]">Loading…</p>
}
function Failed({ label, href }: { label: string; href: string }) {
  return (
    <div className="rounded-xl bg-paper p-3 text-[13px] text-[#55607a]">
      Couldn't reach {label} right now.{' '}
      <a href={href} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-500 underline">
        Open the source
      </a>
      .
    </div>
  )
}

/* ─────────────── local time (live clock) ─────────────── */
function LocalTime() {
  const [t, setT] = useState(nepalNow())
  useEffect(() => {
    const id = setInterval(() => setT(nepalNow()), 1000)
    return () => clearInterval(id)
  }, [])
  return (
    <Card icon={Clock} title="Local time in Nepal">
      <p
        className="text-5xl font-extrabold tabular-nums"
        style={{ fontFamily: 'Fraunces, Georgia, Cambria, serif', color: INK }}
      >
        {t.time}
      </p>
      <p className="mt-1 text-[14px] text-[#55607a]">{t.date}</p>
      <div className="mt-4 space-y-1.5 border-t border-line pt-4 text-[13px]">
        <p className="flex items-center justify-between">
          <span className="text-[#55607a]">Timezone</span>
          <span className="font-semibold">Nepal Time · UTC+5:45</span>
        </p>
        <p className="flex items-center justify-between">
          <span className="text-[#55607a]">Difference</span>
          <span className="font-semibold text-brand-500">{offsetLabel(t.diffH)}</span>
        </p>
      </div>
    </Card>
  )
}

/* ─────────────── weather ─────────────── */
/* Each forecast links on to its place, so the page isn't a dead end. */
const PLACE_OF: Record<string, string> = {
  Pokhara: 'pokhara',
  'Namche (Everest)': 'namche-bazaar',
  Chitwan: 'chitwan-national-park',
}

function Weather() {
  const { data, loading, error } = useAsync(fetchWeather, 10 * 60_000)
  return (
    <Card
      icon={Cloud}
      title="Live weather"
      source="Open-Meteo"
      sourceUrl="https://open-meteo.com/"
      className="lg:col-span-2"
    >
      {loading && !data ? (
        <Loading />
      ) : error && !data ? (
        <Failed label="the weather service" href="https://open-meteo.com/" />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {data!.map((c) => {
            const w = weatherLabel(c.code)
            return (
              <div key={c.name} className="flex items-center gap-3 rounded-2xl bg-paper p-3">
                <WeatherIcon code={c.code} size={28} className="shrink-0 text-[#55607a]" strokeWidth={1.75} />
                <div className="min-w-0 flex-1">
                  {PLACE_OF[c.name] ? (
                    <Link to={`/destinations/${PLACE_OF[c.name]}`} className="block truncate text-[14px] font-bold underline decoration-ink-300 underline-offset-2 hover:text-brand-700">
                      {c.name}
                    </Link>
                  ) : (
                    <p className="truncate text-[14px] font-bold">{c.name}</p>
                  )}
                  <p className="text-[12px] text-[#55607a]">{w.label}</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-extrabold tabular-nums">
                    {c.tempC != null ? Math.round(c.tempC) : '—'}°
                  </p>
                  <p className="flex items-center justify-end gap-1.5 text-[11px] text-[#9aa3b8]">
                    {c.wind != null && (
                      <span className="inline-flex items-center gap-0.5">
                        <Wind size={10} />
                        {Math.round(c.wind)}
                      </span>
                    )}
                    {c.humidity != null && (
                      <span className="inline-flex items-center gap-0.5">
                        <Droplets size={10} />
                        {Math.round(c.humidity)}%
                      </span>
                    )}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </Card>
  )
}

/* ─────────────── currency ─────────────── */
function Currency() {
  const { data, loading, error } = useAsync(fetchForex, 30 * 60_000)
  return (
    <Card
      icon={Coins}
      title="Exchange rates (NPR)"
      source="Nepal Rastra Bank"
      sourceUrl="https://www.nrb.org.np/forex"
      className="lg:col-span-1"
    >
      {loading && !data ? (
        <Loading />
      ) : error && !data ? (
        <Failed label="Nepal Rastra Bank" href="https://www.nrb.org.np/forex" />
      ) : (
        <>
          <div className="space-y-2">
            {data!.rates.map((r) => (
              <div key={r.iso3} className="flex items-center justify-between text-[14px]">
                <span className="font-semibold">
                  1 {r.iso3}
                  {r.unit > 1 ? '' : ''}
                </span>
                <span className="tabular-nums">
                  <span className="font-bold">{r.perOne.toFixed(2)}</span>
                  <span className="text-[#9aa3b8]"> NPR</span>
                </span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[11px] text-[#9aa3b8]">
            Official buying rate, {data!.date}: what you get for 1 unit. Money changers differ slightly.
          </p>
        </>
      )}
    </Card>
  )
}

/* ─────────────── conditions: alerts + quakes ─────────────── */
function Conditions() {
  const alerts = useAsync(() => fetchAlerts(4), 10 * 60_000)
  const quakes = useAsync(() => fetchQuakes(30, 2.5), 10 * 60_000)

  return (
    <Card
      icon={Activity}
      title="Conditions & safety"
      source="BIPAD / NDRRMA · USGS"
      sourceUrl="https://bipadportal.gov.np/"
      className="lg:col-span-3"
    >
      <div className="grid gap-5 md:grid-cols-2">
        {/* alerts */}
        <div>
          <p className="mb-2 flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-wider text-[#55607a]">
            <AlertTriangle size={13} className="text-brand-500" /> Latest disaster alerts
          </p>
          {alerts.loading && !alerts.data ? (
            <Loading />
          ) : alerts.error && !alerts.data ? (
            <Failed label="the BIPAD portal" href="https://bipadportal.gov.np/" />
          ) : alerts.data!.length === 0 ? (
            <p className="text-[13px] text-[#55607a]">No active alerts reported.</p>
          ) : (
            <ul className="space-y-2">
              {alerts.data!.map((a) => (
                <li key={a.id} className="flex items-start gap-2 rounded-xl bg-paper p-2.5">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
                  <span className="min-w-0">
                    <span className="block text-[13px] font-semibold leading-snug">{a.title}</span>
                    <span className="text-[11px] text-[#9aa3b8]">{fmtDate(a.startedOn)}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* quakes */}
        <div>
          <p className="mb-2 flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-wider text-[#55607a]">
            <Activity size={13} className="text-flagblue" /> Recent earthquakes (30 days)
          </p>
          {quakes.loading && !quakes.data ? (
            <Loading />
          ) : quakes.error && !quakes.data ? (
            <Failed label="USGS" href="https://earthquake.usgs.gov/" />
          ) : quakes.data!.length === 0 ? (
            <p className="text-[13px] text-[#55607a]">No quakes above M2.5 in the last 30 days.</p>
          ) : (
            <ul className="space-y-2">
              {quakes.data!.slice(0, 5).map((q, i) => (
                <li key={i} className="flex items-center gap-3 rounded-xl bg-paper p-2.5">
                  <span
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-[13px] font-extrabold text-white"
                    style={{ background: q.mag >= 5 ? RED : '#2b3f57' }}
                  >
                    {q.mag?.toFixed(1)}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[13px] font-semibold">{q.place}</span>
                    <span className="text-[11px] text-[#9aa3b8]">{fmtDate(new Date(q.time).toISOString())}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-line pt-4 text-[12px]">
        <a
          href="https://www.nepaldisaster.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-semibold text-[#16213b] hover:text-brand-500"
        >
          Nepal Disaster live feed <ExternalLink size={12} />
        </a>
        <a
          href="https://bipadportal.gov.np/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-semibold text-[#16213b] hover:text-brand-500"
        >
          BIPAD Portal (NDRRMA) <ExternalLink size={12} />
        </a>
        <span className="ml-auto inline-flex items-center gap-1 text-[#9aa3b8]">
          <RefreshCw size={11} /> auto-refreshes
        </span>
      </div>
    </Card>
  )
}

function fmtDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  } catch {
    return iso?.slice(0, 10) ?? ''
  }
}
