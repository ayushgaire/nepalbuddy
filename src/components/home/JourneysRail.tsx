import { Link } from 'react-router-dom'
import { ArrowRight, Route } from 'lucide-react'
import JourneyCard from '@/components/journeys/JourneyCard'
import { getJourney, journeys } from '@/lib/journeys'

/* One of each kind of Nepal, so a first-time visitor sees the range at a glance. */
const PICKS = [
  'kathmandu-valley-heritage',
  'annapurna-base-camp-trek',
  'kathmandu-chitwan',
  'upper-mustang-trek',
  'pokhara-slow',
  'ilam-tea',
]

export default function JourneysRail() {
  const picks = PICKS.map((id) => getJourney(id)).filter((j): j is NonNullable<typeof j> => Boolean(j))
  return (
    <section id="find-a-trip" aria-labelledby="journeys-h" className="scroll-mt-24 py-14 sm:py-18">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow-luxe mb-2">
              <Route size={15} /> Journeys
            </p>
            <h2 id="journeys-h" className="h-luxe text-[32px] leading-tight text-ink sm:text-[42px]">Not sure where to go? Start here.</h2>
          </div>
          <Link to="/journeys" className="inline-flex items-center gap-1.5 text-[14px] font-bold text-ink hover:text-brand-600">
            All {journeys.length} journeys <ArrowRight size={16} />
          </Link>
        </div>
        <ul className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:gap-5 lg:mx-0 lg:grid lg:grid-cols-3 lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden">
          {picks.map((j) => (
            <li key={j.trip.id} className="w-[78%] shrink-0 snap-start sm:w-[46%] lg:w-auto">
              <JourneyCard journey={j} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
