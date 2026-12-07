import { ShieldCheck, Globe, MapPin, ArrowUpRight } from 'lucide-react'
import { agencies, AGENCY_DIRECTORIES } from '@/data/agencies'
import Seo from '@/components/Seo'
import { PageHeader } from './HotelsPage'

export default function AgenciesPage() {
  return (
    <div className="pt-16">
      <Seo
        title="Trek agencies in Nepal"
        description="Trekking agencies for Nepal, each linked to its official site and real Google reviews — nothing fabricated."
      />
      <PageHeader
        eyebrow="Trek agencies"
        title="Find a licensed operator"
        subtitle="Book guided treks, peak climbs and tailor-made trips through a government-licensed Nepal operator."
      />
      <div className="container-px py-8">
        {/* Official, always-current directories */}
        <div className="grid gap-4 sm:grid-cols-2">
          {AGENCY_DIRECTORIES.map((d) => (
            <a
              key={d.url}
              href={d.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group rounded-2xl border border-ink-900/[0.08] bg-white p-5 shadow-card transition hover:border-brand-400/60"
            >
              <p className="flex items-center gap-2 font-bold text-ink-900">
                <ShieldCheck size={17} className="text-emerald-600" /> {d.name}
                <ArrowUpRight size={15} className="ml-auto text-ink-400 transition group-hover:text-brand-600" />
              </p>
              <p className="mt-1.5 text-sm text-ink-500">{d.desc}</p>
            </a>
          ))}
        </div>

        <div className="mt-8 flex items-start gap-2 text-sm text-ink-500">
          <ShieldCheck size={16} className="mt-0.5 shrink-0 text-ink-400" />
          <p>
            The operators below are established, independently-run companies with verified official websites.
            This isn't an endorsement — read real reviews on each firm's Google listing and confirm current
            licensing via TAAN before paying any deposit.
          </p>
        </div>

        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          {agencies.map((a) => (
            <div
              key={a.name}
              className="flex items-center justify-between gap-4 rounded-2xl border border-ink-900/[0.06] bg-white p-5 shadow-card"
            >
              <div className="min-w-0">
                <h3 className="truncate text-base font-bold text-ink-900">{a.name}</h3>
                <p className="mt-0.5 text-sm text-ink-400">Nepal trekking &amp; expedition operator</p>
              </div>
              <div className="flex shrink-0 flex-wrap justify-end gap-2">
                <a
                  href={a.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-ink-900/10 px-3 py-1.5 text-xs font-semibold text-ink-700 transition hover:border-brand-400 hover:text-brand-600"
                >
                  <Globe size={13} /> Official site
                </a>
                <a
                  href={a.maps}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-ink-900/10 px-3 py-1.5 text-xs font-semibold text-ink-700 transition hover:border-brand-400 hover:text-brand-600"
                >
                  <MapPin size={13} /> Reviews on Google
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
