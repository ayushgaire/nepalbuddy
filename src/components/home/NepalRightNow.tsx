import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Sun, Sparkle, Navigation, Radio } from 'lucide-react'
import { goodRightNow } from '@/lib/search'
import AskCard from '@/components/ask/AskCard'
import DiscoveryRail from '@/components/discovery/DiscoveryRail'
import { Verified } from '@/components/trust/TrustChips'
import LiveNepalNow from '@/components/home/LiveNepalNow'

/* ── "Nepal right now" — the live state of the country, beneath the hero ──
   Leads with real-time conditions (weather, air, Nepal time) and the honest
   count of catalogue places in their best season this month. On phones it reads
   as a live panel, not a column of prose: a tight header, a one-row set of entry
   points, the live strip, then a photo rail. Everything is derived from real
   data — the season count from bestSeason windows, the strip from public APIs. */

const ENTRIES = [
  { icon: Sparkle, label: 'Hidden gems', to: '/explore?gem=1', hint: 'Lesser-known places' },
  { icon: Navigation, label: 'Weekend trips', to: '/explore?dur=weekend', hint: '1–3 day options' },
  { icon: Radio, label: 'Nepal Now', to: '/conditions', hint: 'Live weather & conditions' },
]

export default function NepalRightNow() {
  const now = useMemo(() => goodRightNow(), [])

  return (
    <section className="border-y border-line bg-surface py-10 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header — tight, not a paragraph */}
        <p className="mb-1.5 inline-flex items-center gap-2 text-[13px] font-semibold text-brand-600">
          <Sun size={15} /> Nepal right now
        </p>
        <h2
          className="text-balance text-[22px] font-bold leading-tight text-ink sm:text-[28px]"
          style={{ fontFamily: 'Clash Display, Plus Jakarta Sans, sans-serif' }}
        >
          {now.count} places are at their best this {now.month}
        </h2>
        <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-muted">
          <Verified />
          <span>Computed live from each place’s best-season window</span>
        </p>

        {/* Entry points — one horizontal row on phones, wraps on desktop */}
        <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
          {ENTRIES.map((e) => (
            <Link
              key={e.label}
              to={e.to}
              title={e.hint}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-line bg-paper px-3.5 py-2 text-[13px] font-semibold text-ink transition hover:border-brand-500/40 hover:text-brand-600"
            >
              <e.icon size={14} className="text-brand-500" /> {e.label}
            </Link>
          ))}
        </div>

        {/* Live strip — the premium, real-time centrepiece */}
        <div className="mt-5">
          <LiveNepalNow />
        </div>

        {/* Places in season — photo rail, freshness stated once above (not per card) */}
        <DiscoveryRail
          className="mt-6"
          title=""
          ariaLabel="Places in season this month"
        >
          {now.items.map((it) => (
            <li key={it.slug} className="w-[62%] shrink-0 snap-start sm:w-[220px]">
              <AskCard item={it} compact showVerified={false} />
            </li>
          ))}
        </DiscoveryRail>
      </div>
    </section>
  )
}
