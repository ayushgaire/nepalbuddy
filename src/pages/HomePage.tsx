import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Compass, MapPin, Mail } from 'lucide-react'
import { activities } from '@/data/activities'
import type { Activity } from '@/data/types'
import { getDestination } from '@/data/destinations'
import { getStarterTrip, starterTrips } from '@/data/starterTrips'
import AskNepalHero from '@/components/home/AskNepalHero'
import WhatToDoToday from '@/components/home/today/WhatToDoToday'
import NepalHappeningNow from '@/components/home/NepalHappeningNow'
import JustLanded from '@/components/home/JustLanded'
import DiscoveryRail from '@/components/discovery/DiscoveryRail'
import SmartImage from '@/components/SmartImage'
import BookingActions from '@/components/listings/BookingActions'
import { photo, categoryGradient } from '@/lib/images'
import Seo from '@/components/Seo'

/* Home spine, consolidated: ask → right now → find your trip → just landed →
   what's happening → experiences. Every feature kept, fewer sections, less text. */
export default function HomePage() {
  return (
    <div className="bg-paper text-ink">
      <Seo path="/" />
      <AskNepalHero />
      <WhatToDoToday />
      <FindYourTrip />
      <JustLanded />
      <div className="bg-surface pt-8 sm:pt-10">
        <NepalHappeningNow />
      </div>
      <Experiences />
      <ListYourBusiness />
    </div>
  )
}

/* ───────────── List your business — a slim operator invitation above the footer.
   Presentation + mailto only. No approval claims, no stock imagery. ───────────── */
const LISTING_MAILTO =
  'mailto:team@codyza.com' +
  '?subject=NepalBuddy%20business%20listing%20enquiry' +
  '&body=' +
  encodeURIComponent(
    'Business name:\n' +
      'Business type (hotel, lodge, homestay, trek agency, experience):\n' +
      'Town or district:\n' +
      'Website, map, or booking link:\n' +
      'Contact name (optional):\n',
  )

function ListYourBusiness() {
  return (
    <section aria-labelledby="list-business-heading" className="pb-16 pt-4 sm:pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-token-xl border border-gold-500/40 bg-surface px-6 py-8 shadow-card sm:px-10 sm:py-10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between lg:gap-10">
            <div className="max-w-2xl">
              <p className="eyebrow-luxe mb-3">
                <Compass size={15} /> For operators
              </p>
              <h2 id="list-business-heading" className="h-luxe text-[26px] leading-tight text-ink-900 sm:text-[32px]">
                List your business on NepalBuddy
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-muted">
                Run a hotel, lodge, homestay, trek agency, or local experience in Nepal? Email us your
                business name, location, and a link where we can learn more. Our team reviews
                submissions before they go live.
              </p>
            </div>
            <div className="flex shrink-0 flex-col items-start gap-2 lg:items-end">
              <a href={LISTING_MAILTO} className="btn-primary">
                <Mail size={17} /> Email our listings team
              </a>
              <a
                href="mailto:team@codyza.com"
                className="select-all text-[13px] font-semibold text-brand-600 hover:text-brand-700"
              >
                team@codyza.com
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ───────────── Find your trip — Design 4: one featured ready-made route beside a
   compact list of more routes, with clear paths to the custom planner and to trek
   discovery. Reads the starter catalogue directly so stop order matches the planner.
   (StarterTrips stays a separate component for its PlanPage use.) ───────────── */
const FEATURED_STARTER = 'kathmandu-weekend'
/* A deliberately varied shortlist for the homepage — a classic trek, a remote one,
   culture, wildlife and a no-trek break — with a link to the full catalogue below.
   The complete set of ready-made routes lives on the planner (/plan). */
const MORE_STARTERS = [
  'everest-base-camp-trek',
  'annapurna-circuit-trek',
  'ghorepani-poon-hill-trek',
  'kathmandu-valley-temples-crafts',
  'pokhara-city-lakeside-sights',
  'koshi-tappu-eastern-hills',
]

/** Ordered, human-readable stop names for a starter trip's day sequence. */
function stopNames(days: { stops: string[] }[]): string[] {
  return days
    .flatMap((d) => d.stops)
    .map((slug) => {
      const dest = getDestination(slug)
      return dest?.shortName ?? dest?.name ?? slug
    })
}

function FindYourTrip() {
  const featured = getStarterTrip(FEATURED_STARTER)
  const more = MORE_STARTERS.map((id) => getStarterTrip(id)).filter(
    (t): t is NonNullable<typeof t> => Boolean(t),
  )
  if (!featured) return null
  const stops = stopNames(featured.days)

  return (
    <section id="find-a-trip" className="relative scroll-mt-24 overflow-hidden pb-12 pt-12 sm:pb-16 sm:pt-16">
      <div className="nb-contour pointer-events-none absolute inset-0" aria-hidden />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header className="mb-6">
          <p className="eyebrow-luxe mb-2">
            <Compass size={15} /> Plan a trip
          </p>
          <h2 className="h-luxe text-[32px] leading-tight text-ink sm:text-[42px]">Find your trip</h2>
        </header>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-5 lg:gap-8">
          {/* Featured route (≈60%) */}
          <article className="overflow-hidden rounded-token-xl border border-line bg-surface shadow-card lg:col-span-3">
            <img
              src={photo(featured.photo)}
              alt={`${featured.title} — ${featured.region}`}
              width={1200}
              height={400}
              loading="lazy"
              className="h-40 w-full object-cover object-center sm:h-[200px]"
            />
            <div className="p-5 sm:p-6">
              <p className="text-[12px] font-bold uppercase tracking-wide text-faint">
                {featured.days.length} days · {featured.region}
              </p>
              <h3 className="mt-1.5 h-luxe text-[22px] leading-tight text-ink-900 sm:text-[26px]">
                {featured.title}
              </h3>
              <ol className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13.5px] text-muted">
                {stops.map((s, i) => (
                  <li key={`${s}-${i}`} className="inline-flex items-center gap-2">
                    {i > 0 && <ArrowRight size={13} className="shrink-0 text-faint" aria-hidden />}
                    <span>{s}</span>
                  </li>
                ))}
              </ol>
              <Link to={`/plan?starter=${featured.id}`} className="btn-primary mt-5">
                Customize this trip <ArrowRight size={17} />
              </Link>
            </div>
          </article>

          {/* More ready-made routes (≈40%) */}
          <div className="lg:col-span-2">
            <h3 className="text-[13px] font-bold uppercase tracking-wide text-faint">More ready-made routes</h3>
            <ul className="mt-3 space-y-3">
              {more.map((trip) => (
                <li key={trip.id}>
                  <Link
                    to={`/plan?starter=${trip.id}`}
                    className="group flex items-center gap-3 rounded-token-lg border border-line bg-surface p-2.5 transition hover:border-brand-500/40 hover:shadow-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                  >
                    <img
                      src={photo(trip.photo)}
                      alt=""
                      width={120}
                      height={120}
                      loading="lazy"
                      className="h-16 w-20 shrink-0 rounded-token-lg object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate font-display text-[15px] font-bold leading-tight text-ink">{trip.title}</p>
                      <p className="mt-0.5 text-[12.5px] font-semibold text-muted">
                        {trip.days.length} days · {trip.region}
                      </p>
                    </div>
                    <ArrowRight size={16} className="ml-auto shrink-0 text-faint transition group-hover:text-brand-600" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2.5">
              <Link to="/plan" className="inline-flex items-center gap-1.5 text-[14px] font-bold text-ink hover:text-brand-600">
                See all {starterTrips.length} routes <ArrowRight size={16} />
              </Link>
              <Link to="/plan?starter=custom" className="inline-flex items-center gap-1.5 text-[14px] font-bold text-ink hover:text-brand-600">
                Build my own trip <ArrowRight size={16} />
              </Link>
              <Link to="/explore?cat=Treks" className="inline-flex items-center gap-1.5 text-[14px] font-bold text-ink hover:text-brand-600">
                Browse treks <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ───────────── Experiences you can book — the activities rail (keeps direct booking) ───────────── */
const ADVENTURE_SLUGS = [
  'grg-adventure-kayaking', 'the-last-resort', 'sunrise-paragliding',
  'the-cliff-nepal', 'highground-adventures', 'himalayan-single-track',
]

function Experiences() {
  useEffect(() => {
    if (window.location.hash === '#experiences') {
      document.getElementById('experiences')?.scrollIntoView({ behavior: 'instant' })
    }
  }, [])

  const picks = ADVENTURE_SLUGS.map((slug) => activities.find((a) => a.slug === slug)).filter(
    (a): a is Activity => Boolean(a),
  )
  return (
    <section id="experiences" className="scroll-mt-28 pb-14 pt-14 sm:pb-16 sm:pt-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="brass-rule mb-10" aria-hidden />
        <DiscoveryRail
          kicker="Get the blood going"
          title="Experiences you can book"
          to="/activities"
          cta="All experiences"
          ariaLabel="Bookable adventure experiences"
        >
          {picks.map((act) => (
            <li
              key={act.slug}
              className="group flex w-[84%] shrink-0 flex-col overflow-hidden rounded-token-xl border border-line bg-surface transition hover:-translate-y-0.5 hover:shadow-card sm:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-2rem)/3)] xl:w-[calc((100%-3rem)/4)]"
            >
              <Link to={`/activities#${act.slug}`} aria-label={`${act.name}, ${act.operator}`} className="relative block aspect-video overflow-hidden">
                <SmartImage src={act.image} alt={act.name} gradient={categoryGradient('Adventure')} className="h-full w-full" imgClassName="transition duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
                <h3 className="absolute inset-x-0 bottom-0 p-4 text-[17px] font-bold leading-tight text-white drop-shadow">{act.name}</h3>
              </Link>
              <div className="flex flex-1 flex-col p-4">
                <p className="text-[13px] font-bold text-ink">{act.operator}</p>
                <p className="mt-1 inline-flex items-center gap-1 text-xs text-muted"><MapPin size={13} /> {act.location}</p>
                <div className="mt-3 border-t border-line pt-3">
                  <BookingActions kind="activity" slug={act.slug} info={act} name={`${act.name}, ${act.operator}`} />
                </div>
              </div>
            </li>
          ))}
        </DiscoveryRail>
        <p className="mt-5 max-w-3xl text-[12px] leading-relaxed text-faint">
          Operator details are provider-published and were checked on 7 December 2026. You book and pay
          each operator directly. NepalBuddy takes no payment.
        </p>
      </div>
    </section>
  )
}
