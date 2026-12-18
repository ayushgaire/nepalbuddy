import { useState } from 'react'
import { Link } from 'react-router-dom'
import { PlaneLanding, Clock, Map, Wallet, FileText, ArrowRight } from 'lucide-react'
import {
  ARRIVAL_CHECKED_ISO, ARRIVAL_ESSENTIALS, LANDING_WINDOWS,
} from '@/data/arrival'

const QUICK_LINKS = [
  { icon: PlaneLanding, label: 'Full arrival guide', to: '/arrival' },
  { icon: Wallet, label: 'What things cost', to: '/prices' },
  { icon: FileText, label: 'Permits & safety', to: '/permits' },
  { icon: Map, label: 'Explore the map', to: '/explore' },
]

const checked = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' })
  .format(new Date(ARRIVAL_CHECKED_ISO))

/* "Just landed in Nepal" — the first-hours experience. Pick when you land and
   it lays out your first few hours, with the real numbers a new arrival needs
   and the links to go deeper. Everything here is sourced and dated. */
export default function JustLanded() {
  const [key, setKey] = useState(LANDING_WINDOWS[0].key)
  const window = LANDING_WINDOWS.find((w) => w.key === key) ?? LANDING_WINDOWS[0]

  return (
    <section className="border-y border-line bg-surface py-14 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-7 max-w-xl">
          <p className="mb-1.5 inline-flex items-center gap-2 text-[13px] font-semibold text-brand-600">
            <PlaneLanding size={15} /> Just landed
          </p>
          <h2
            className="text-[26px] font-bold leading-tight text-ink sm:text-[32px]"
            style={{ fontFamily: 'Clash Display, Plus Jakarta Sans, sans-serif' }}
          >
            Your first hours in Nepal
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed text-muted">
            Tell us when you land and we lay out the first few hours.
          </p>
        </div>

        <div className="grid gap-5 lg:grid-cols-5">
          {/* Chooser + essentials */}
          <div className="space-y-5 lg:col-span-2">
            <div role="tablist" aria-label="When do you land?" className="grid grid-cols-2 gap-2">
              {LANDING_WINDOWS.map((w) => {
                const on = w.key === key
                return (
                  <button
                    key={w.key}
                    role="tab"
                    aria-selected={on}
                    onClick={() => setKey(w.key)}
                    className={
                      on
                        ? 'rounded-token-lg border border-brand-500 bg-brand-500/10 px-3 py-2.5 text-left'
                        : 'rounded-token-lg border border-line bg-paper px-3 py-2.5 text-left transition hover:border-brand-500/40'
                    }
                  >
                    <span className={on ? 'block text-[14px] font-bold text-brand-700' : 'block text-[14px] font-bold text-ink'}>{w.label}</span>
                    <span className="block text-[12px] text-muted">{w.time}</span>
                  </button>
                )
              })}
            </div>

            <dl className="grid grid-cols-2 gap-2.5">
              {ARRIVAL_ESSENTIALS.map((e) => (
                <div key={e.label} className="rounded-token-lg border border-line bg-paper p-3.5">
                  <dt className="text-[12px] font-semibold text-muted">{e.label}</dt>
                  <dd className="mt-0.5 text-[16px] font-bold text-ink">{e.value}</dd>
                  <dd className="mt-1 text-[12px] leading-snug text-faint">{e.note}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* First-hours timeline */}
          <div className="rounded-token-xl bg-ink p-6 text-white sm:p-7 lg:col-span-3">
            <div className="flex items-center gap-2 text-[13px] font-semibold text-white/60">
              <Clock size={15} /> {window.label} · {window.time}
            </div>
            <p className="mt-2 text-[18px] font-bold leading-snug">{window.summary}</p>

            <ol key={window.key} className="mt-5 space-y-3">
              {window.steps.map((step, i) => (
                <li key={step} className="flex gap-3">
                  <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white/10 text-[12px] font-bold text-white">
                    {i + 1}
                  </span>
                  <span className="text-[14.5px] leading-relaxed text-white/90">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Quick links (map, prices, permits, full guide) + source */}
        <div className="mt-6 flex flex-wrap items-center gap-2">
          {QUICK_LINKS.map(({ icon: Icon, label, to }) => (
            <Link
              key={to}
              to={to}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-3.5 py-2 text-[13px] font-semibold text-ink transition hover:border-brand-500/40 hover:text-brand-600"
            >
              <Icon size={14} className="text-brand-500" /> {label}
              <ArrowRight size={13} />
            </Link>
          ))}
        </div>
        <p className="mt-4 text-[12px] text-faint">
          Indicative figures, not live quotes. Confirm at the counter. Checked {checked}.
        </p>
      </div>
    </section>
  )
}
