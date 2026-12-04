import { Mountain, Compass, MapPinned, ShieldCheck } from 'lucide-react'
import { destinations } from '@/data/destinations'

// Honest figures derived from the real catalog — no invented numbers.
const total = destinations.length
const treks = destinations.filter((d) => d.category === 'Treks').length
const regions = new Set(destinations.map((d) => d.region)).size

const STATS = [
  { icon: Compass, value: `${total}+`, label: 'Places to explore', sub: 'Treks, hikes, temples & parks' },
  { icon: Mountain, value: `${treks}`, label: 'Trekking routes', sub: 'With day-by-day intel' },
  { icon: MapPinned, value: `${regions}`, label: 'Regions covered', sub: 'Across all of Nepal' },
  { icon: ShieldCheck, value: 'Free', label: 'To plan & save', sub: 'No booking fees to browse' },
]

export default function StatsBand() {
  return (
    <section className="container-px -mt-12 relative z-20">
      <div className="grid grid-cols-2 overflow-hidden rounded-3xl border border-ink-900/[0.06] bg-white shadow-lift lg:grid-cols-4">
        {STATS.map((s, i) => (
          <div
            key={s.label}
            className={`flex items-start gap-3.5 p-5 sm:p-6 ${
              i !== 0 ? 'lg:border-l' : ''
            } ${i % 2 === 1 ? 'border-l' : ''} ${i >= 2 ? 'border-t lg:border-t-0' : ''} border-ink-900/[0.06]`}
          >
            <span className="mt-0.5 grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-brand-500/10 text-brand-600">
              <s.icon size={20} />
            </span>
            <div className="min-w-0">
              <p className="font-display text-2xl font-bold leading-none text-ink-900 sm:text-[27px]">
                {s.value}
              </p>
              <p className="mt-1.5 text-[13px] font-semibold text-ink-800">{s.label}</p>
              <p className="mt-0.5 text-xs leading-snug text-ink-400">{s.sub}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
