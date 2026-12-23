import { Link } from 'react-router-dom'
import { useState } from 'react'
import { ShieldCheck, MapPin, ArrowUpRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { agencies, AGENCY_DIRECTORIES, AGENCY_VERIFY_LINKS } from '@/data/agencies'
import Seo from '@/components/Seo'
import { PageHeader } from './HotelsPage'
import BookingActions from '@/components/listings/BookingActions'
import SectionCallout from '@/components/listings/SectionCallout'
import ReportError from '@/components/ReportError'

const chip =
  'inline-flex items-center gap-1 rounded-full border border-ink-900/10 px-2.5 py-1 text-[11px] font-semibold text-ink-600 transition hover:border-brand-400 hover:text-brand-600'

/* Route and specialty chips, most common first, from the agencies' own tags. */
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
      <Seo
        title="Trekking agencies in Nepal"
        description="Licensed trekking operators by route and specialty, each linked to its official booking page and record."
      />
      <PageHeader
        eyebrow="Trekking agencies"
        title="Find a licensed operator"
        subtitle="Book guided treks, peak climbs and tailor-made trips through a government-licensed Nepal operator, chosen for route coverage and specialty."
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
            Each operator below shows a Nepal tourism licence or TAAN membership, and they're chosen for route
            coverage and specialty. This isn't an endorsement: read real reviews on each firm's Google listing and
            confirm current licensing via TAAN before paying any deposit. Details checked in December 2026.
          </p>
        </div>

        <div role="group" aria-label="Route or specialty" className="mt-5 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] sm:flex-wrap">
          {[['All', agencies.length] as [string, number], ...TAG_COUNTS].map(([t, n]) => {
            const on = t === 'All' ? !tag : tag === t
            return (
              <button
                key={t}
                type="button"
                aria-pressed={on}
                onClick={() => setTag(t === 'All' || tag === t ? null : t)}
                className={cn('shrink-0 whitespace-nowrap rounded-full border px-3 py-2 text-[13px] font-semibold transition sm:px-4 sm:text-sm', on ? 'border-ink-900 bg-ink-900 text-white' : 'border-ink-900/10 bg-white text-ink-600 hover:border-ink-900/25')}
              >
                {t} <span className="font-normal opacity-70">{n}</span>
              </button>
            )
          })}
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          {list.map((a) => (
            <div
              key={a.slug}
              className="flex flex-col rounded-2xl border border-ink-900/[0.06] bg-white p-5 shadow-card"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="text-base font-bold text-ink-900">{a.name}</h3>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-ink-400">
                    <MapPin size={12} /> {a.base}
                  </p>
                </div>
                {a.tags?.length ? (
                  <div className="flex shrink-0 flex-wrap justify-end gap-1">
                    {a.tags.map((t) => (
                      <span key={t} className="rounded-full bg-brand-500/10 px-2 py-0.5 text-[10px] font-bold text-brand-700">
                        {t}
                      </span>
                    ))}
                  </div>
                ) : null}
              </div>

              <p className="mt-2 text-[13px] leading-relaxed text-ink-500">{a.bestFit}</p>

              <div className="mt-4 border-t border-ink-900/5 pt-4">
                <BookingActions
                  kind="agency"
                  slug={a.slug}
                  info={{ ...a, officialUrl: a.website }}
                  name={a.name}
                  label={a.slug === 'asian-trekking' || a.slug === '3-sisters-adventure-trekking'
                    ? 'Request on provider website' : undefined}
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <a href={a.maps} target="_blank" rel="noopener noreferrer" className={chip}>
                    <MapPin size={12} /> Reviews on Google
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 rounded-2xl border border-ink-900/[0.06] bg-canvas p-5 text-sm text-ink-500">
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
          <Link to="/journeys?theme=mountains" className="font-semibold text-brand-600 underline">See the treks on the map</Link>
          , then check the{' '}
          <Link to="/permits" className="font-semibold text-brand-600 underline">permits each one needs</Link>.
        </p>

        <SectionCallout
          title="List your trekking agency on NepalBuddy"
          buttonLabel="Email us about your trekking agency"
          href="mailto:team@codyza.com?subject=List%20my%20trekking%20agency%20on%20NepalBuddy"
        >
          Run a trekking agency in Nepal? Email{' '}
          <a href="mailto:team@codyza.com" className="font-semibold text-brand-600 hover:underline">
            team@codyza.com
          </a>{' '}
          if you'd like your agency featured. Include your agency name, the routes you guide, and your official
          website.
        </SectionCallout>
      </div>
    </div>
  )
}
