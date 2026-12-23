import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Cloud, CloudSun, Mountain, Sunrise } from 'lucide-react'
import { useAsync } from '@/hooks/useAsync'
import { fetchMountainForecast, skyOf, SKY_LABEL, VIEWPOINTS, type Sky } from '@/lib/mountainView'

const SKY_STYLE: Record<Sky, { icon: typeof Mountain; tone: string; bar: string }> = {
  clear: { icon: Mountain, tone: 'text-emerald-700', bar: 'bg-emerald-500' },
  some: { icon: CloudSun, tone: 'text-brass-700', bar: 'bg-brass-500' },
  cloudy: { icon: Cloud, tone: 'text-muted', bar: 'bg-ink-300' },
}

const nepalHour = () =>
  Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kathmandu', hour: '2-digit', hourCycle: 'h23' }).format(new Date()))

/* Will the Himalaya show at sunrise? Six classic viewpoints, each with its
   sunrise time and the forecast cloud cover at that hour. Numbers only, from
   Open-Meteo; once the morning has passed it opens on tomorrow. */
export default function MountainView() {
  const forecast = useAsync(() => fetchMountainForecast(), 60 * 60_000)
  const [day, setDay] = useState<0 | 1>(nepalHour() >= 9 ? 1 : 0)
  // The section is the forecast: if the forecast service is down, leave it out.
  if (forecast.error && !forecast.data) return null
  const rows = forecast.data?.days[day]

  return (
    <section aria-labelledby="mv-h" className="container-px pb-14 sm:pb-16">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="mv-h" className="h-luxe text-[28px] leading-tight text-ink-900 sm:text-[34px]">Mountain views at sunrise</h2>
          <p lang="ne" className="font-deva text-[15px] text-muted">हिमाल कहाँ देखिन्छ?</p>
        </div>
        <div role="group" aria-label="Choose a day" className="flex rounded-full border border-line bg-surface p-1">
          {(['Today', 'Tomorrow'] as const).map((label, i) => (
            <button
              key={label}
              type="button"
              aria-pressed={day === i}
              onClick={() => setDay(i as 0 | 1)}
              className={
                'rounded-full px-4 py-1.5 text-[13px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ' +
                (day === i ? 'bg-ink-900 text-white' : 'text-muted hover:text-ink')
              }
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <ul className="grid grid-cols-2 gap-2.5 sm:gap-3 md:grid-cols-3 lg:grid-cols-6">
        {VIEWPOINTS.map((v, i) => {
          const r = rows?.[i]
          const sky = skyOf(r?.cloud ?? null)
          const style = sky ? SKY_STYLE[sky] : null
          const Icon = style?.icon ?? Mountain
          return (
            <li key={v.slug}>
              <Link
                to={`/destinations/${v.slug}`}
                className="group flex h-full flex-col rounded-token-xl border border-line bg-surface p-3.5 transition hover:-translate-y-0.5 hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="min-w-0 truncate text-[15px] font-bold text-ink-900 group-hover:text-brand-600">{v.name}</p>
                  <Icon size={20} aria-hidden className={'shrink-0 ' + (style?.tone ?? 'text-faint')} />
                </div>
                <p className="whitespace-nowrap text-[12px] text-faint">
                  {v.area} · {v.altitudeM.toLocaleString('en-US')} m
                </p>

                {r && sky && style ? (
                  <>
                    <p className={`mt-3 text-[17px] font-bold leading-none ${style.tone}`}>{SKY_LABEL[sky]}</p>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line" aria-hidden>
                      <div className={`h-full rounded-full ${style.bar}`} style={{ width: `${Math.max(4, r.cloud ?? 0)}%` }} />
                    </div>
                    <p className="mt-1.5 text-[12px] tabular-nums text-muted">{r.cloud}% cloud</p>
                    <p className="mt-auto flex items-center gap-1.5 pt-3 text-[12px] font-semibold tabular-nums text-ink-700">
                      <Sunrise size={14} aria-hidden className="text-brand-600" /> {r.sunrise}
                    </p>
                  </>
                ) : (
                  <p className="mt-3 text-[13px] text-muted">{forecast.error ? 'Forecast unavailable' : 'Loading…'}</p>
                )}
              </Link>
            </li>
          )
        })}
      </ul>

      <p className="mt-3 text-[12px] text-faint">
        Forecast cloud cover in the hour of sunrise, Nepal time.{' '}
        <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-ink">
          Open-Meteo
        </a>
      </p>
    </section>
  )
}
