import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { MapPin } from 'lucide-react'
import { activities } from '@/data/activities'
import type { Activity } from '@/data/types'
import AskNepalHero from '@/components/home/AskNepalHero'
import WhatToDoToday from '@/components/home/today/WhatToDoToday'
import NepalHappeningNow from '@/components/home/NepalHappeningNow'
import JustLanded from '@/components/home/JustLanded'
import NepalIn3D from '@/components/home/NepalIn3D'
import JourneysRail from '@/components/home/JourneysRail'
import WaysIn from '@/components/home/WaysIn'
import DiscoveryRail from '@/components/discovery/DiscoveryRail'
import SmartImage from '@/components/SmartImage'
import BookingActions from '@/components/listings/BookingActions'
import { categoryGradient } from '@/lib/images'
import Seo from '@/components/Seo'

/* Home spine, traveller-first: arrive (hero) → pick a journey → see the shape
   of the country (3D) → follow what you love → today → just landed → what's on
   → experiences. Each door leads to its own page; the home page stays a map
   of where to go next, not a guidebook. */
export default function HomePage() {
  return (
    <div className="bg-paper text-ink">
      <Seo path="/" />
      <AskNepalHero />
      <JourneysRail />
      <NepalIn3D />
      <div className="pt-14 sm:pt-16"><WaysIn /></div>
      <WhatToDoToday />
      <JustLanded />
      <div className="bg-surface pt-8 sm:pt-10">
        <NepalHappeningNow />
      </div>
      <Experiences />
    </div>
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
