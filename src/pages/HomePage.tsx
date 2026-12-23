import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Compass, MapPin, Mail } from 'lucide-react'
import { activities } from '@/data/activities'
import type { Activity } from '@/data/types'
import { getStarterTrip } from '@/data/starterTrips'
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
        <div className="rounded-token-xl border border-brass-500/40 bg-surface px-6 py-8 shadow-card sm:px-10 sm:py-10">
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

/* ───────────── Find your trip — an editorial gallery of three equally-weighted
   portrait route cards (a tea-country hill trip, an art-town break and a wildlife
   escape), with the full catalogue one click away via "Browse all routes" and the
   custom planner as the primary action. Reads the starter catalogue directly.
   (StarterTrips stays a separate component for its PlanPage use.) ───────────── */
const FEATURED_ROUTES = ['ilam-tea', 'janakpur-mithila', 'bardia-wildlife']

function FindYourTrip() {
  const routes = FEATURED_ROUTES.map((id) => getStarterTrip(id)).filter(
    (t): t is NonNullable<typeof t> => Boolean(t),
  )
  if (!routes.length) return null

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

        {/* Editorial gallery — three equal portrait cards. A manually scrollable
            row on narrow screens (next card peeks); an even grid from lg up. */}
        <ul className="-mx-4 flex snap-x snap-mandatory gap-5 overflow-x-auto px-4 pb-1 [-ms-overflow-style:none] [scrollbar-width:none] sm:gap-6 lg:mx-0 lg:grid lg:grid-cols-3 lg:overflow-visible lg:px-0 lg:pb-0 [&::-webkit-scrollbar]:hidden">
          {routes.map((trip) => (
            <li key={trip.id} className="w-[74%] shrink-0 snap-start sm:w-[47%] lg:w-auto lg:shrink">
              <Link
                to={`/plan?starter=${trip.id}`}
                className="group block rounded-token-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
              >
                <div className="overflow-hidden rounded-token-xl bg-surface shadow-card">
                  <img
                    src={photo(trip.photo)}
                    alt={`${trip.title} — ${trip.region}`}
                    width={600}
                    height={800}
                    loading="lazy"
                    className="aspect-[3/4] w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <h3 className="mt-3 h-luxe text-[20px] leading-tight text-ink-900 transition group-hover:text-brand-700 sm:text-[22px]">
                  {trip.title}
                </h3>
                <p className="mt-0.5 text-[13px] font-semibold text-muted">
                  {trip.days.length} days · {trip.region}
                </p>
              </Link>
            </li>
          ))}
        </ul>

        {/* Actions — kept outside the scrolling row */}
        <div className="mt-7 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link to="/plan" className="inline-flex items-center gap-1.5 text-[14px] font-bold text-ink hover:text-brand-600">
              Browse all routes <ArrowRight size={16} />
            </Link>
            <Link to="/explore?cat=Treks" className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-muted hover:text-brand-600">
              Browse treks <ArrowRight size={16} />
            </Link>
          </div>
          <Link to="/plan?starter=custom" className="btn-primary">
            Build my trip <ArrowRight size={17} />
          </Link>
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
