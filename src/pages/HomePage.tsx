import { Link } from 'react-router-dom'
import { ArrowRight, Map, FileText, HeartPulse, ClipboardList, MapPin } from 'lucide-react'
import { activities } from '@/data/activities'
import type { Activity } from '@/data/types'
import AskNepalHero from '@/components/home/AskNepalHero'
import NepalRightNow from '@/components/home/NepalRightNow'
import NepalHappeningNow from '@/components/home/NepalHappeningNow'
import ArrivalJourney from '@/components/home/ArrivalJourney'
import DiscoveryRail from '@/components/discovery/DiscoveryRail'
import SmartImage from '@/components/SmartImage'
import BookingActions from '@/components/listings/BookingActions'
import { categoryGradient } from '@/lib/images'
import Seo from '@/components/Seo'

/* The home page spine:
   ask → right-now → what's happening → arrival guide → experiences → plan.
   One primary action up top, real hierarchy, no repeated card rows. */
export default function HomePage() {
  return (
    <div className="bg-paper text-ink">
      <Seo path="/" />
      <AskNepalHero />
      <NepalRightNow />
      <NepalHappeningNow />
      <ArrivalJourney />
      <Experiences />
      <PlanYourTrip />
    </div>
  )
}

/* ───────────── Experiences you can book — the activities rail (keeps direct booking) ───────────── */
const ADVENTURE_SLUGS = [
  'grg-adventure-kayaking', 'the-last-resort', 'sunrise-paragliding',
  'the-cliff-nepal', 'highground-adventures', 'himalayan-single-track',
]

function Experiences() {
  const picks = ADVENTURE_SLUGS.map((slug) => activities.find((a) => a.slug === slug)).filter(
    (a): a is Activity => Boolean(a),
  )
  return (
    <section className="pb-14 sm:pb-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <DiscoveryRail
          kicker="Get the blood going"
          title="Experiences you can book"
          to="/activities"
          cta="All experiences"
          ariaLabel="Bookable adventure experiences"
          autoScroll
        >
          {picks.map((act) => (
            <li
              key={act.slug}
              data-slide
              className="group flex w-[80%] shrink-0 snap-start flex-col overflow-hidden rounded-token-xl border border-line bg-surface transition hover:-translate-y-1 hover:shadow-lift sm:w-[320px]"
            >
              <Link to={`/activities#${act.slug}`} aria-label={`${act.name} — ${act.operator}`} className="relative block aspect-[16/10] overflow-hidden">
                <SmartImage src={act.image} alt={act.name} gradient={categoryGradient('Adventure')} className="h-full w-full" imgClassName="transition duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />
                <h3 className="absolute inset-x-0 bottom-0 p-4 text-[17px] font-bold leading-tight text-white drop-shadow">{act.name}</h3>
              </Link>
              <div className="flex flex-1 flex-col p-4">
                <p className="text-[13px] font-bold text-ink">{act.operator}</p>
                <p className="mt-1 inline-flex items-center gap-1 text-[12px] text-faint"><MapPin size={12} /> {act.location}</p>
                <div className="mt-4 border-t border-line pt-4 [margin-top:auto]">
                  <BookingActions info={act} name={`${act.name} — ${act.operator}`} />
                </div>
              </div>
            </li>
          ))}
        </DiscoveryRail>
        <p className="mt-5 max-w-3xl text-[12px] leading-relaxed text-faint">
          Operator details are provider-published and were checked on 7 December 2026. You book and pay
          each operator directly — NepalBuddy takes no payment.
        </p>
      </div>
    </section>
  )
}

/* ───────────── Plan your trip — app-style tools ───────────── */
function PlanYourTrip() {
  const RED = '#c85a2e'
  const BLUE = '#003893'
  const tools = [
    { icon: Map, color: RED, title: 'Explore the map', body: 'Every place pinned — filter by type, region and season, and see what’s nearby.', to: '/explore', cta: 'Open the map' },
    { icon: FileText, color: BLUE, title: 'Permits & costs', body: 'National-park tickets, restricted-area permits and the TIMS card — what each route needs.', to: '/permits', cta: 'Check permits' },
    { icon: ClipboardList, color: RED, title: 'Build a trip', body: 'Save routes, line up the days and keep everything for your trip in one place.', to: '/plan', cta: 'Start planning' },
    { icon: HeartPulse, color: BLUE, title: 'Altitude & safety', body: 'Acclimatisation guidance, warning signs and emergency numbers before you need them.', to: '/permits#safety', cta: 'Stay safe' },
  ]
  return (
    <section className="pb-16 sm:pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-7">
          <p className="mb-1.5 text-[13px] font-semibold text-brand-600">Everything in one place</p>
          <h2
            className="max-w-xl text-[26px] font-bold leading-tight text-ink sm:text-[32px]"
            style={{ fontFamily: 'Clash Display, Plus Jakarta Sans, sans-serif' }}
          >
            Plan your trip, start to finish
          </h2>
          <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-muted">
            Four tools, in the order you’ll reach for them — from the first look at the map to
            the numbers you want in your pocket on the trail.
          </p>
        </div>

        {/* A numbered journey, not a grid of equal tiles — the steps read in order,
            connected on desktop by a single hairline behind the step markers. */}
        <ol className="relative grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-10 hidden h-px bg-gradient-to-r from-transparent via-line to-transparent lg:block"
          />
          {tools.map((t, i) => (
            <li key={t.title} className="relative">
              <Link
                to={t.to}
                className="group flex h-full flex-col rounded-token-xl border border-line bg-surface p-5 transition hover:-translate-y-1 hover:border-brand-500/40 hover:shadow-lg"
              >
                <div className="mb-5 flex items-center gap-3">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-line bg-surface text-[12.5px] font-bold tabular-nums text-brand-600">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span
                    className="grid h-11 w-11 place-items-center rounded-token-lg"
                    style={{ background: `${t.color}15`, color: t.color }}
                  >
                    <t.icon size={22} />
                  </span>
                </div>
                <h3 className="text-[17px] font-bold leading-tight">{t.title}</h3>
                <p className="mt-2 flex-1 text-[13.5px] leading-relaxed text-muted">{t.body}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-bold text-brand-500">
                  {t.cta}
                  <ArrowRight size={15} className="transition group-hover:translate-x-0.5" />
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
