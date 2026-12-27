import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowRight, CalendarDays } from 'lucide-react'
import Seo from '@/components/Seo'
import { ROUTE_META } from '@/lib/routeMeta'
import JourneyCard from '@/components/journeys/JourneyCard'
import { journeys, MONTH_SHORT, nepalMonth, seasonFit } from '@/lib/journeys'
import { CURATED_EVENTS, FESTIVALS } from '@/data/events'
import { SEASONS, seasonOf } from '@/data/seasons'
import { PageHeader } from '@/components/layout/PageHeader'
import { cn } from '@/lib/utils'

const calendar = [...FESTIVALS, ...CURATED_EVENTS].sort((a, b) => a.date.localeCompare(b.date))
const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kathmandu' }).format(new Date())
const dayFmt = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })

/* When to go: tap a month, see the season, the routes in their best months,
   and the festivals on our calendar for that month. */
export default function WhenToGoPage() {
  const [params, setParams] = useSearchParams()
  const now = nepalMonth()
  const m = Number(params.get('month'))
  const month = m >= 1 && m <= 12 ? m - 1 : now
  const season = seasonOf(month)
  const good = useMemo(() => journeys.filter((j) => seasonFit(j, month) === 'good'), [month])
  const events = useMemo(
    () => calendar.filter((e) => e.date >= today && Number(e.date.slice(5, 7)) - 1 === month),
    [month],
  )

  return (
    <div className="pt-16">
      <Seo {...ROUTE_META['/when-to-go']} />
      <PageHeader image="/images/sarangkot.jpg" position="50% 54%" eyebrow="When to go" title={<>Pick <em>your month</em></>} subtitle="See the season, the routes at their best and what's on." />

      <div className="container-px py-8">
        <div role="group" aria-label="Month" className="grid grid-cols-6 gap-1.5 sm:grid-cols-12">
          {MONTH_SHORT.map((label, i) => {
            const on = i === month
            return (
              <button
                key={label}
                type="button"
                aria-pressed={on}
                onClick={() => setParams(i === now ? {} : { month: String(i + 1) }, { replace: true })}
                className={cn(
                  'relative min-h-12 rounded-xl border text-[13px] font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500',
                  on ? 'border-ink-900 bg-ink-900 text-white' : 'border-line bg-surface text-ink-700 hover:border-ink-300',
                )}
              >
                {label}
                {i === now && <span className="absolute inset-x-0 bottom-1 mx-auto block h-1 w-1 rounded-full bg-brand-500" aria-label="this month" />}
              </button>
            )
          })}
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <div className="rounded-token-xl border border-line bg-surface p-4 sm:col-span-2">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-faint">{MONTH_SHORT[month]} is</p>
            <p className="mt-1 text-[24px] font-bold text-ink-900">
              {season.name} <span lang="ne" className="font-deva text-[18px] font-semibold text-brand-600">{season.ne}</span>
            </p>
            <p className="mt-1 text-[14px] text-muted">{season.note}</p>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-1">
            <Count n={good.length} label="routes at their best" to={`/journeys?month=${month + 1}`} />
            <Count n={events.length} label={events.length === 1 ? 'festival or event' : 'festivals and events'} to="/events" />
          </div>
        </div>

        {events.length > 0 && (
          <ul className="mt-6 flex flex-wrap gap-2" aria-label={`Festivals in ${MONTH_SHORT[month]}`}>
            {events.map((e) => (
              <li key={`${e.name}-${e.date}`} className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-[13px] font-semibold text-ink-900">
                <CalendarDays size={13} className="text-brand-600" aria-hidden /> {e.name}
                <span className="font-normal text-muted">· {dayFmt.format(new Date(`${e.date}T00:00:00Z`))}</span>
              </li>
            ))}
          </ul>
        )}

        <h2 className="h-luxe mb-4 mt-10 text-[26px] text-ink-900">Best in {MONTH_SHORT[month]}</h2>
        {good.length ? (
          <ul className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {good.slice(0, 8).map((j) => <li key={j.trip.id}><JourneyCard journey={j} month={month} /></li>)}
          </ul>
        ) : (
          <p className="rounded-token-xl border border-line bg-surface p-5 text-[14px] text-muted">No route has {MONTH_SHORT[month]} in its best months.</p>
        )}
        {good.length > 8 && (
          <Link to={`/journeys?month=${month + 1}`} className="btn-outline mt-5">
            All {good.length} on the map <ArrowRight size={15} />
          </Link>
        )}

        <h2 className="sr-only">All seasons</h2>
        <ul className="mt-12 grid gap-2 sm:grid-cols-4">
          {SEASONS.map((s) => (
            <li key={s.id} className={cn('rounded-xl border p-3', s.id === season.id ? 'border-brand-300 bg-brand-500/5' : 'border-line bg-surface')}>
              <p className="text-[14px] font-bold text-ink-900">{s.name} <span lang="ne" className="font-deva text-[13px] text-muted">{s.ne}</span></p>
              <p className="text-[12px] text-muted">{s.months.map((i) => MONTH_SHORT[i]).join(' · ')}</p>
            </li>
          ))}
        </ul>
        <Link to="/trek-planner#seasons" className="mt-4 inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-brand-600 hover:text-brand-700">
          Trekking months by region <ArrowRight size={15} aria-hidden />
        </Link>
      </div>
    </div>
  )
}

function Count({ n, label, to }: { n: number; label: string; to: string }) {
  return (
    <Link to={to} className="group flex items-center justify-between gap-2 rounded-token-xl border border-line bg-surface p-4 transition hover:border-brand-300">
      <span>
        <span className="block text-[26px] font-bold tabular-nums leading-none text-ink-900">{n}</span>
        <span className="mt-1 block text-[12px] text-muted">{label}</span>
      </span>
      <ArrowRight size={16} className="text-faint group-hover:text-brand-600" aria-hidden />
    </Link>
  )
}
