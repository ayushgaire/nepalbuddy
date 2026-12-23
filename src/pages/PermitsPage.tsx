import { useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { FileText, Phone, Activity, CloudSun, AlertTriangle, Mountain } from 'lucide-react'
import { permits } from '@/data/permits'
import { PageHeader } from './HotelsPage'
import Reveal from '@/components/Reveal'
import Seo from '@/components/Seo'
import ReportError from '@/components/ReportError'
import WeatherIcon from '@/components/WeatherIcon'
import { useAsync } from '@/hooks/useAsync'
import { fetchPointWeather, weatherLabel } from '@/lib/live'
import { getDestination } from '@/data/destinations'

const EMERGENCY = [
  { label: 'Police', number: '100' },
  { label: 'Ambulance', number: '102' },
  { label: 'Tourist Police', number: '1144' },
  { label: 'Fire', number: '101' },
  { label: 'Himalayan Rescue Association', number: '+977 1 4440292' },
  { label: 'Nepal Tourism Board', number: '+977 1 4256909' },
]


const AMS = [
  { stage: 'AMS (mild)', signs: 'Headache, nausea, fatigue, poor sleep.', action: 'Stop ascending, rest, hydrate. Do not go higher until it clears.' },
  { stage: 'HACE (brain)', signs: 'Confusion, loss of coordination, severe headache.', action: 'Descend immediately — this is a medical emergency.' },
  { stage: 'HAPE (lungs)', signs: 'Breathlessness at rest, cough, chest tightness.', action: 'Descend immediately and seek oxygen / evacuation.' },
]

export default function PermitsPage() {
  const { hash, key } = useLocation()
  const navigate = useNavigate()
  useEffect(() => {
    if (!hash) return
    // Seasons have their own page; old links to #seasons go straight there.
    if (hash === '#seasons') {
      navigate('/when-to-go', { replace: true })
      return
    }
    const id = hash === '#safety' ? 'altitude' : hash.slice(1)
    document.getElementById(id)?.scrollIntoView({ behavior: 'instant' })
  }, [hash, key, navigate])

  return (
    <div className="pt-16 [&_section]:scroll-mt-16">
      <Seo
        title="Permits & safety"
        description="Trekking permits and fees, altitude sickness signs and emergency numbers for Nepal."
      />
      <PageHeader
        eyebrow="Traveller info"
        title="Permits & safety"
        subtitle="Trekking permits and their fees, altitude sickness signs and every emergency number."
      />

      {/* Permits table */}
      <section className="container-px py-10" id="permits">
        <h2 className="font-display text-2xl font-bold text-ink-900">Permit Center</h2>
        <p className="mt-2 max-w-2xl text-ink-500">
          Fees vary by season and nationality (SAARC vs foreign). Figures are indicative — confirm current rates
          with the Nepal Tourism Board or a licensed agency.
        </p>
        <div className="mt-3"><ReportError context="Permits & fees" /></div>
        <Reveal className="mt-6 overflow-hidden rounded-2xl border border-ink-900/[0.07]">
          {permits.map((p, i) => (
            <div
              key={p.slug}
              className={`grid gap-1 p-5 sm:grid-cols-[1.4fr_1fr_1.2fr] sm:items-center ${
                i % 2 ? 'bg-white' : 'bg-canvas'
              } border-b border-ink-900/5 last:border-0`}
            >
              <div>
                <p className="flex items-center gap-2 font-bold text-ink-900">
                  <FileText size={15} className="text-brand-500" /> {p.name}
                </p>
                <p className="mt-0.5 text-sm text-ink-500">{p.region}</p>
              </div>
              <p className="text-sm font-bold text-ink-800">{p.cost}</p>
              <div className="text-sm text-ink-500">
                <p>{p.requiredFor}</p>
                {p.notes && <p className="mt-0.5 text-xs text-ink-400">{p.notes}</p>}
              </div>
            </div>
          ))}
        </Reveal>
      </section>

      {/* Altitude */}
      <section className="container-px py-10" id="altitude">
        <div className="flex items-center gap-2">
          <Activity size={22} className="text-brand-500" />
          <h2 className="font-display text-2xl font-bold text-ink-900">Altitude sickness</h2>
        </div>
        <p className="mt-2 max-w-2xl text-ink-500">
          Ascend slowly, hydrate, and never climb with symptoms. The golden rule: if in doubt, go down.
        </p>
        <Reveal className="mt-6 grid gap-4 lg:grid-cols-3">
          {AMS.map((a) => (
            <div key={a.stage} className="rounded-2xl border border-ink-900/[0.06] bg-white p-5">
              <p className="flex items-center gap-2 font-bold text-ink-900">
                <AlertTriangle size={16} className="text-amber-500" /> {a.stage}
              </p>
              <p className="mt-2 text-sm text-ink-600">
                <span className="font-semibold text-ink-700">Signs:</span> {a.signs}
              </p>
              <p className="mt-1.5 text-sm text-ink-600">
                <span className="font-semibold text-ink-700">What to do:</span> {a.action}
              </p>
            </div>
          ))}
        </Reveal>
      </section>

      {/* Emergency + weather */}
      <section className="container-px grid gap-6 py-10 lg:grid-cols-2" id="emergency">
        <div className="rounded-2xl border border-ink-900/[0.06] bg-white p-6">
          <div className="flex items-center gap-2">
            <Phone size={20} className="text-brand-500" />
            <h2 className="font-display text-xl font-bold text-ink-900">Emergency contacts</h2>
          </div>
          <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
            {EMERGENCY.map((e) => (
              <a
                key={e.label}
                href={`tel:${e.number.replace(/\s/g, '')}`}
                className="flex items-center justify-between rounded-xl border border-ink-900/5 bg-canvas px-4 py-3 transition hover:border-brand-300"
              >
                <span className="text-sm font-medium text-ink-700">{e.label}</span>
                <span className="font-bold text-brand-600">{e.number}</span>
              </a>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-ink-900/[0.06] bg-white p-6" id="weather">
          <div className="flex items-center gap-2">
            <CloudSun size={20} className="text-brand-500" />
            <h2 className="font-display text-xl font-bold text-ink-900">Live weather</h2>
          </div>
          <TrekWeather />
        </div>
      </section>
    </div>
  )
}

/* Live conditions at four trekking areas, at each destination's own map point
   (Open-Meteo). Replaces a placeholder that showed "—°C". */
const TREK_POINTS = ['everest-base-camp', 'annapurna-base-camp', 'langtang-valley', 'manaslu-circuit']

function TrekWeather() {
  const points = TREK_POINTS.map((slug) => getDestination(slug)).filter((d): d is NonNullable<typeof d> => Boolean(d?.lat && d?.lng))
  const { data, error } = useAsync(
    () => Promise.all(points.map((d) => fetchPointWeather(d.lat!, d.lng!))),
    30 * 60_000,
  )
  return (
    <>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {points.map((d, i) => {
          const w = data?.[i]
          return (
            <Link key={d.slug} to={`/destinations/${d.slug}`} className="flex items-center justify-between rounded-xl bg-gradient-to-br from-sky-50 to-white px-4 py-3 transition hover:from-sky-100">
              <span className="flex items-center gap-1.5 text-sm font-medium text-ink-700">
                <Mountain size={14} className="text-sky-500" /> {d.name.replace(/ Trek$/, '')}
              </span>
              <span className="flex items-center gap-1.5 text-sm font-semibold text-ink-900">
                {w && w.tempC != null ? (
                  <>
                    <WeatherIcon code={w.code} size={16} className="text-sky-600" aria-label={weatherLabel(w.code).label} />
                    {Math.round(w.tempC)}°C
                  </>
                ) : (
                  <span className="text-ink-400">{error ? 'n/a' : '…'}</span>
                )}
              </span>
            </Link>
          )
        })}
      </div>
      <p className="mt-3 text-[12px] text-ink-400">
        Now, at each route&apos;s map point. Source:{' '}
        <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer" className="underline">Open-Meteo</a>. Full forecast on{' '}
        <Link to="/conditions" className="font-semibold text-brand-600 underline">Nepal now</Link>.
      </p>
    </>
  )
}
