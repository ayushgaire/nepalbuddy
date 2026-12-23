import { Link } from 'react-router-dom'
import { ArrowRight, BedDouble, FileCheck2, Plane } from 'lucide-react'
import RouteFinder from '@/components/tools/RouteFinder'

const STAY_AREAS = [
  { id: 'kathmandu', label: 'Kathmandu' },
  { id: 'pokhara', label: 'Pokhara' },
  { id: 'jungle', label: 'Jungle' },
  { id: 'south', label: 'Lumbini' },
]

/* After the hero's journey picker (the first step), the rest of the trip in
   three: get there, stay, get ready. The picker isn't repeated here. */
export default function PlanSteps() {
  return (
    <section aria-labelledby="plan-h" className="container-px py-12 sm:py-14">
      <h2 id="plan-h" className="h-luxe mb-5 text-[28px] text-ink-900 sm:text-[34px]">Picked a journey? Three steps left</h2>
      <div className="grid gap-3 lg:grid-cols-2 lg:grid-rows-[auto_auto]">
        <div className="rounded-token-xl border border-line bg-surface p-4 sm:p-5 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <StepHead n={1} icon={<Plane size={18} />} title="Get there" to="/getting-around" />
          <RouteFinder compact />
        </div>

        <Step n={2} icon={<BedDouble size={18} />} title="Find a stay" to="/hotels">
          <div className="flex flex-wrap gap-2">
            {STAY_AREAS.map((a) => <Pill key={a.id} to={`/hotels?area=${a.id}`}>{a.label}</Pill>)}
          </div>
        </Step>

        <Step n={3} icon={<FileCheck2 size={18} />} title="Get ready" to="/readiness">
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
