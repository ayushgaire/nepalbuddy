import { Link } from 'react-router-dom'
import { ExternalLink, Plane, Bus, PlaneLanding, CarTaxiFront } from 'lucide-react'
import Seo from '@/components/Seo'
import RouteFinder from '@/components/tools/RouteFinder'
import { AIRLINES, BUSES, CITY_TRANSPORT, TRANSPORT_CHECKED, TRANSPORT_SOURCE, type BookingOutlet } from '@/data/transport'
import { landHimalayan } from '@/data/travelPrices'
import { PageHeader } from './HotelsPage'

/* Getting around: one place for flights and buses. Pick two places to see the
   ways between them, then book with the operator directly. */
export default function GettingAroundPage() {
  return (
    <div className="pt-16">
      <Seo
        title="Getting around Nepal: flights and buses"
        description="How to get between Kathmandu, Pokhara, Chitwan, Lumbini, Lukla and more: flight and bus times, and where to book each one directly."
      />
      <PageHeader eyebrow="Getting around" title="From here to there" subtitle="Pick two places. See every way between them, then book with the airline or bus company." />

      <div className="container-px py-8">
        <section aria-label="Route finder" className="rounded-token-xl border border-line bg-surface p-4 shadow-card sm:p-6">
          <RouteFinder />
        </section>

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <Outlets id="airlines" icon={<Plane size={18} />} title="Domestic airlines" items={AIRLINES} />
          <Outlets
            id="buses"
            icon={<Bus size={18} />}
            title="Bus tickets"
            items={[...BUSES, { name: 'Land Himalayan', url: landHimalayan, note: 'Kathmandu to Pokhara tourist bus' }]}
          />
        </div>
        <div className="mt-8">
          <Outlets id="city" icon={<CarTaxiFront size={18} />} title="Inside Kathmandu and Pokhara" items={CITY_TRANSPORT} />
        </div>

        <p className="mt-3 text-[12px] text-faint">
          Airlines from the{' '}
          <a href={TRANSPORT_SOURCE.url} target="_blank" rel="noopener noreferrer" className="underline">{TRANSPORT_SOURCE.label}</a>{' '}
          list, checked {TRANSPORT_CHECKED}. City options come from each operator's own page, checked the same day. Each company sets its own fares and schedules. NepalBuddy takes no payment.
        </p>

        <Link to="/arrival" className="mt-8 flex items-center gap-3 rounded-token-xl border border-line bg-surface p-4 transition hover:border-brand-300">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-500/10 text-brand-600"><PlaneLanding size={20} aria-hidden /></span>
          <span>
            <span className="block text-[15px] font-bold text-ink-900">Just landed in Kathmandu?</span>
            <span className="block text-[13px] text-muted">Taxi, SIM, cash and your first hours</span>
          </span>
        </Link>
      </div>
    </div>
  )
}

function Outlets({ id, icon, title, items }: { id: string; icon: React.ReactNode; title: string; items: BookingOutlet[] }) {
  return (
    <section id={id} className="scroll-mt-24" aria-labelledby={`${id}-h`}>
      <h2 id={`${id}-h`} className="mb-3 flex items-center gap-2 text-[18px] font-bold text-ink-900">
        <span className="text-brand-600">{icon}</span> {title}
      </h2>
      <ul className={id === 'city' ? 'grid gap-2 sm:grid-cols-2 lg:grid-cols-3' : 'grid gap-2 sm:grid-cols-2'}>
        {items.map((o) => (
          <li key={o.name} className="min-w-0">
            <a href={o.url} target="_blank" rel="noopener noreferrer" className="group flex items-center justify-between gap-3 rounded-xl border border-line bg-surface p-3 transition hover:border-brand-300">
              <span className="min-w-0">
                <span className="block text-[14px] font-bold text-ink-900">{o.name}</span>
                <span className="block truncate text-[12px] text-muted">{o.note}</span>
              </span>
              <ExternalLink size={15} className="shrink-0 text-faint group-hover:text-brand-600" aria-hidden />
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
