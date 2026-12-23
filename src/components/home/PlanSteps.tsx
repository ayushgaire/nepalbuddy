import { Link } from 'react-router-dom'
import { ArrowRight, BedDouble, CalendarDays, FileCheck2, Plane, Route } from 'lucide-react'
import RouteFinder from '@/components/tools/RouteFinder'
import { journeys, MONTH_SHORT, nepalMonth, seasonFit } from '@/lib/journeys'

const STAY_AREAS = [
  { id: 'kathmandu', label: 'Kathmandu' },
  { id: 'pokhara', label: 'Pokhara' },
  { id: 'jungle', label: 'Jungle' },
  { id: 'south', label: 'Lumbini' },
]

/* The whole trip in four steps, the way the best tourism sites structure it:
   choose, get there, stay, get ready. Step 2 is a working route finder. */
export default function PlanSteps() {
  const month = nepalMonth()
  const goodNow = journeys.filter((j) => seasonFit(j, month) === 'good').length

  return (
    <section aria-labelledby="plan-h" className="container-px py-12 sm:py-14">
      <h2 id="plan-h" className="h-luxe mb-5 text-[28px] text-ink-900 sm:text-[34px]">Your trip in four steps</h2>
      <div className="grid gap-3 lg:grid-cols-2 lg:grid-rows-[auto_auto_auto]">
        <Step n={1} icon={<Route size={18} />} title="Choose a journey">
          <div className="flex flex-wrap gap-2">
            <Pill to="/journeys">All {journeys.length} journeys</Pill>
            <Pill to={`/journeys?month=${month + 1}`}>{goodNow} good in {MONTH_SHORT[month]}</Pill>
            <Pill to="/when-to-go" icon={<CalendarDays size={13} />}>When to go</Pill>
          </div>
        </Step>

        <div className="rounded-token-xl border border-line bg-surface p-4 sm:p-5 lg:col-start-2 lg:row-span-3 lg:row-start-1">
          <StepHead n={2} icon={<Plane size={18} />} title="Get there" to="/getting-around" />
          <RouteFinder compact />
        </div>

        <Step n={3} icon={<BedDouble size={18} />} title="Find a stay" to="/hotels">
          <div className="flex flex-wrap gap-2">
            {STAY_AREAS.map((a) => <Pill key={a.id} to={`/hotels?area=${a.id}`}>{a.label}</Pill>)}
          </div>
        </Step>

        <Step n={4} icon={<FileCheck2 size={18} />} title="Get ready" to="/readiness">
          <div className="flex flex-wrap gap-2">
            <Pill to="/permits">Permits</Pill>
            <Pill to="/prices">Costs</Pill>
            <Pill to="/arrival">Arrival</Pill>
            <Pill to="/travel-smart">Scams</Pill>
          </div>
        </Step>
      </div>
    </section>
  )
}

function StepHead({ n, icon, title, to }: { n: number; icon: React.ReactNode; title: string; to?: string }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-3">
      <p className="flex items-center gap-2.5">
        <span className="grid h-8 w-8 place-items-center rounded-full bg-ink-900 text-[13px] font-bold text-white">{n}</span>
        <span className="text-brand-600">{icon}</span>
        <span className="text-[17px] font-bold text-ink-900">{title}</span>
      </p>
      {to && (
        <Link to={to} aria-label={`${title}: open`} className="grid h-9 w-9 place-items-center rounded-full text-faint transition hover:bg-canvas hover:text-brand-600">
          <ArrowRight size={17} aria-hidden />
        </Link>
      )}
    </div>
  )
}

function Step({ n, icon, title, to, children }: { n: number; icon: React.ReactNode; title: string; to?: string; children: React.ReactNode }) {
  return (
    <div className="rounded-token-xl border border-line bg-surface p-4 sm:p-5">
      <StepHead n={n} icon={icon} title={title} to={to} />
      {children}
    </div>
  )
}

function Pill({ to, icon, children }: { to: string; icon?: React.ReactNode; children: React.ReactNode }) {
  return (
    <Link to={to} className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-line bg-paper px-4 text-[13px] font-semibold text-ink-900 transition hover:border-brand-300 hover:text-brand-700">
      {icon && <span className="text-brand-600">{icon}</span>}
      {children}
    </Link>
  )
}
