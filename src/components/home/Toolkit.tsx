import { Link } from 'react-router-dom'
import {
  PlaneLanding, Wallet, FileCheck2, ListChecks, ShieldAlert, BedDouble, Compass, CalendarDays,
} from 'lucide-react'

const TOOLS = [
  { to: '/arrival', icon: PlaneLanding, label: 'Just landed', hint: 'Your first hours' },
  { to: '/permits', icon: FileCheck2, label: 'Permits', hint: 'What you need where' },
  { to: '/readiness', icon: ListChecks, label: 'Ready to go?', hint: 'Your checklist' },
  { to: '/prices', icon: Wallet, label: 'What it costs', hint: 'Real fares and fees' },
  { to: '/travel-smart', icon: ShieldAlert, label: 'Avoid scams', hint: 'Know before you pay' },
  { to: '/events', icon: CalendarDays, label: 'What’s on', hint: 'Festivals and gigs' },
  { to: '/hotels', icon: BedDouble, label: 'Stays', hint: 'Book direct' },
  { to: '/agencies', icon: Compass, label: 'Guides', hint: 'Licensed agencies' },
]

/* The travel desk: every tool one tap away, icons first, two words each. */
export default function Toolkit() {
  return (
    <section aria-labelledby="toolkit-h" className="container-px py-12 sm:py-14">
      <h2 id="toolkit-h" className="h-luxe mb-5 text-[26px] text-ink-900 sm:text-[30px]">Travel desk</h2>
      <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
        {TOOLS.map(({ to, icon: Icon, label, hint }) => (
          <li key={to}>
            <Link
              to={to}
              className="group flex min-h-[5.5rem] items-center gap-3 rounded-token-xl border border-line bg-surface p-3.5 transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-card sm:p-4"
            >
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-500/10 text-brand-600 transition group-hover:bg-brand-600 group-hover:text-white">
                <Icon size={20} aria-hidden />
              </span>
              <span className="min-w-0">
                <span className="block text-[15px] font-bold leading-tight text-ink-900">{label}</span>
                <span className="mt-0.5 block text-[12px] text-muted">{hint}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
