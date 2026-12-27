import { Link } from 'react-router-dom'
import { useState } from 'react'
import { ShieldCheck, MapPin, ArrowUpRight } from 'lucide-react'
import { CatalogSelect } from '@/components/CatalogFields'
import { agencies, AGENCY_DIRECTORIES, AGENCY_VERIFY_LINKS } from '@/data/agencies'
import Seo from '@/components/Seo'
import { ROUTE_META } from '@/lib/routeMeta'
import { PageHeader } from '@/components/layout/PageHeader'
import BookingActions from '@/components/listings/BookingActions'
import ListYourBusiness from '@/components/business/ListYourBusiness'
import ReportError from '@/components/ReportError'

const chip =
  'inline-flex min-h-10 items-center gap-1.5 text-[13px] font-medium text-muted transition-colors hover:text-ink hover:underline'

/* Routes and specialties, most common first, from the agencies' own tags. */
const TAG_COUNTS = Object.entries(
  agencies.reduce<Record<string, number>>((acc, a) => {
    for (const t of a.tags ?? []) acc[t] = (acc[t] ?? 0) + 1
    return acc
  }, {}),
)
  .filter(([, n]) => n >= 2)
  .sort((a, b) => b[1] - a[1])

export default function AgenciesPage() {
  const [tag, setTag] = useState<string | null>(null)
  const list = tag ? agencies.filter((a) => a.tags?.includes(tag)) : agencies
  return (
    <div className="pt-16">
      <Seo {...ROUTE_META['/agencies']} />
      <PageHeader
        title={<>Find a <em>licensed operator</em></>}
        subtitle="Compare local agencies for guided treks, climbs and custom trips."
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
              className="group rounded-2xl border border-ink-900/[0.08] bg-white p-5 transition hover:border-brand-400/60"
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
            Each operator below shows a Nepal tourism licence or TAAN membership, and they're chosen for route
            coverage and specialty. This isn't an endorsement: read real reviews on each firm's Google listing and
            confirm current licensing via TAAN before paying any deposit. Details checked in December 2026.
          </p>
        </div>

        <div className="mt-6 flex flex-wrap items-end gap-x-6 gap-y-3">
          <div className="w-full sm:max-w-sm">
            <CatalogSelect label="Route or specialty" value={tag} onChange={(v) => setTag(v || null)}>
              <option value="">All specialties</option>
              {TAG_COUNTS.map(([t, n]) => <option key={t} value={t}>{t} ({n})</option>)}
            </CatalogSelect>
          </div>
          <p role="status" className="text-sm text-muted sm:py-3">{list.length} agencies</p>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          {list.map((a) => (
            <div
              key={a.slug}
              className="flex flex-col rounded-2xl border border-line bg-white p-5"
            >
              <div className="flex flex-col gap-2">
                <div className="min-w-0">
                  <h3 className="text-xl font-semibold tracking-tight text-ink">{a.name}</h3>
                  <p className="mt-0.5 flex items-center gap-1 text-sm text-muted">
                    <MapPin size={12} /> {a.base}
                  </p>
                </div>
                {a.tags?.length ? <p className="text-sm font-medium text-muted">{a.tags.join(' · ')}</p> : null}
              </div>

              <p className="mt-2 text-[15px] leading-relaxed text-muted">{a.bestFit}</p>

              <div className="mt-4 border-t border-ink-900/5 pt-4">
                <BookingActions
                  kind="agency"
                  slug={a.slug}
                  info={{ ...a, officialUrl: a.website }}
                  name={a.name}
                />
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                  <a href={a.maps} target="_blank" rel="noopener noreferrer" className={chip}>
                    <MapPin size={12} /> Reviews on Google
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 rounded-2xl border border-line bg-canvas p-5 text-sm text-ink-500">
          <p>
            For a trek deposit, match the agency's legal name against TAAN's directory and ask for a written
            quote spelling out guide and porter arrangements, permits, transport, meals, cancellation terms and
            emergency procedures. Check the exact route with the Nepal Tourism Board — TIMS, guide and
            restricted-area rules depend on the itinerary.
          </p>
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5">
            {AGENCY_VERIFY_LINKS.map((l) => (
              <a
                key={l.url}
                href={l.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-brand-600 underline-offset-2 hover:underline"
              >
                {l.label}
              </a>
            ))}
          </div>
          <div className="mt-3"><ReportError context="Trek agencies" /></div>
        </div>

        {/* The next step after choosing an agency: the route and its permits. */}
        <p className="mt-8 text-sm text-ink-600">
          Still choosing a route?{' '}
          <Link to="/journeys?theme=mountains&map=1" className="font-semibold text-brand-600 underline">See the treks on the map</Link>
          , then check the{' '}
          <Link to="/permits" className="font-semibold text-brand-600 underline">permits each one needs</Link>.
        </p>

        <ListYourBusiness />
      </div>
    </div>
  )
}
