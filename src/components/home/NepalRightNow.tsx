import { useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Sun, Sparkle, Navigation, Radio } from 'lucide-react'
import { goodRightNow } from '@/lib/search'
import AskCard from '@/components/ask/AskCard'
import DiscoveryRail from '@/components/discovery/DiscoveryRail'
import LiveNepalNow from '@/components/home/LiveNepalNow'

/* ── "Nepal right now" — the slim trust strip beneath the hero (strategy §7 hybrid) ──
   Leads with the honest live state: how many catalogue places are in their best
   season this month, with a few picks. Also the lightweight entry points for
   locals / weekenders / repeat visitors (brief §F): hidden gems, nearby, Nepal
   Now live conditions. Everything here is derived from real bestSeason data. */

const ENTRIES = [
  { icon: Sparkle, label: 'Hidden gems', to: '/explore?gem=1', hint: 'Lesser-known places' },
  { icon: Navigation, label: 'Weekend trips', to: '/explore?dur=weekend', hint: '1–3 day options' },
  { icon: Radio, label: 'Nepal Now', to: '/conditions', hint: 'Live weather & conditions' },
]

export default function NepalRightNow() {
  const now = useMemo(() => goodRightNow(), [])

  useEffect(() => {
    if (window.location.hash === '#in-season') {
      document.getElementById('in-season')?.scrollIntoView({ behavior: 'instant' })
    }
  }, [])

  return (
    <section className="border-y border-line bg-surface py-10 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <div className="min-w-0">
            <p className="mb-1.5 inline-flex items-center gap-2 text-[13px] font-semibold text-brand-600">
              <Sun size={15} /> Nepal right now
            </p>
            <h2
              className="text-balance text-[22px] font-bold leading-tight text-ink sm:text-[28px]"
              style={{ fontFamily: 'Clash Display, Plus Jakarta Sans, sans-serif' }}
            >
              Nepal in {now.month}
            </h2>
            <p className="mt-2 inline-flex flex-wrap items-center gap-x-2 gap-y-1 text-[13.5px] text-muted">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[12px] font-semibold text-emerald-700">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Updated live
              </span>
              what is in season this month
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {ENTRIES.map((e) => (
              <Link
                key={e.label}
                to={e.to}
                title={e.hint}
                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-3.5 py-2 text-[13px] font-semibold text-ink transition hover:border-brand-500/40 hover:text-brand-600"
              >
                <e.icon size={14} className="text-brand-500" /> {e.label}
              </Link>
            ))}
          </div>
        </div>

        <LiveNepalNow />

        <DiscoveryRail
          className="mt-6"
          title={<span id="in-season" className="scroll-mt-28">In season now</span>}
          ariaLabel="Places in season this month"
        >
          {now.items.slice(0, 4).map((it) => (
            <li key={it.slug} className="w-[68%] shrink-0 sm:w-[calc((100%-2rem)/3)] lg:w-[calc((100%-3rem)/4)] xl:w-[calc((100%-4rem)/5)]">
              <AskCard item={it} compact seasonal />
            </li>
          ))}
        </DiscoveryRail>
      </div>
    </section>
  )
}
