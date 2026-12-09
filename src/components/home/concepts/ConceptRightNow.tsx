import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Radio } from 'lucide-react'
import { goodRightNow } from '@/lib/search'
import { destinations } from '@/data/destinations'
import AskCard from '@/components/ask/AskCard'
import { Verified } from '@/components/trust/TrustChips'

/* ── Concept C · "Nepal, right now" ──
   Leads with the honest live state instead of a photo: how many places are in
   their best season this month, a quick at-a-glance read, and the picks — all
   from real bestSeason data. Owns the trust positioning immediately. Editorial,
   data-forward grid. (In the shipped home page this runs as a slim strip; here
   it's shown hero-sized for comparison.) */

export default function ConceptRightNow() {
  const now = useMemo(() => goodRightNow(new Date(), 6), [])
  const stats = useMemo(() => {
    const treks = destinations.filter((d) => d.category === 'Treks').length
    const total = destinations.length
    return { treks, total }
  }, [])
  const today = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })

  return (
    <section className="bg-ink text-white" aria-label="Nepal right now">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[360px_1fr] lg:px-8 lg:py-16">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[12.5px] font-semibold text-white/85 ring-1 ring-inset ring-white/20">
            <Radio size={14} /> {today}
          </p>
          <h1
            className="mt-5 text-balance text-[clamp(2.2rem,5vw,3.5rem)] font-semibold leading-[1.02]"
            style={{ fontFamily: 'Clash Display, Plus Jakarta Sans, sans-serif' }}
          >
            Nepal, right now
          </h1>
          <p className="mt-4 text-[15.5px] leading-relaxed text-white/80">
            The honest state of the country today — what’s in season, what’s worth your week, drawn
            only from places we’ve verified.
          </p>

          <dl className="mt-7 grid grid-cols-2 gap-3">
            <Stat n={now.count} label={`in best season this ${now.month}`} />
            <Stat n={stats.treks} label="trekking routes mapped" />
          </dl>

          <div className="mt-6 inline-flex items-center gap-2 rounded-token border border-white/15 bg-white/5 px-3 py-2 text-[12.5px] text-white/75">
            <Verified /> counts come from each place’s season window
          </div>

          <Link
            to="/conditions"
            className="mt-6 inline-flex items-center gap-1.5 rounded-full bg-brand-500 px-5 py-2.5 text-[14px] font-bold text-white hover:bg-brand-600"
          >
            Live weather & conditions <ArrowRight size={15} />
          </Link>
        </div>

        <div>
          <p className="mb-3 text-[13px] font-semibold uppercase tracking-wide text-white/55">
            Good to go this {now.month}
          </p>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {now.items.map((it) => (
              <li key={it.slug}>
                <AskCard item={it} compact />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

function Stat({ n, label }: { n: number; label: string }) {
  return (
    <div className="rounded-token-lg border border-white/12 bg-white/5 p-4">
      <dt className="text-[34px] font-bold leading-none text-brand-400" style={{ fontFamily: 'Clash Display, sans-serif' }}>
        {n}
      </dt>
      <dd className="mt-1.5 text-[12.5px] leading-snug text-white/70">{label}</dd>
    </div>
  )
}
