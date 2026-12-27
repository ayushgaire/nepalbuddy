import { Link } from 'react-router-dom'
import { Mountain } from 'lucide-react'
import { photo } from '@/lib/images'
import Picture from '@/components/Picture'
import { MONTH_SHORT, nepalMonth, seasonFit, THEME_LABEL, type Journey } from '@/lib/journeys'
import { MODE_ICON } from './ModeChips'
import RouteSpark from './RouteSpark'

/* A journey preview: the photo, its real route shape, and the
   three facts a traveller scans for (how long, how high, how you get around). */
export default function JourneyCard({ journey, eager = false, month }: { journey: Journey; eager?: boolean; month?: number }) {
  const { trip } = journey
  const m = month ?? nepalMonth()
  return (
    <Link
      to={`/journeys/${trip.id}`}
      className="group block rounded-token-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
    >
      <div className="relative overflow-hidden rounded-token-xl bg-ink shadow-card">
        <Picture
          src={photo(trip.photo, 800, 1000)}
          alt=""
          loading={eager ? 'eager' : 'lazy'}
          width={800}
          height={1000}
          className="aspect-square w-full object-cover transition-transform duration-300 motion-safe:group-hover:scale-[1.025] sm:aspect-[4/5]"
        />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
        {seasonFit(journey, m) === 'good' && (
          <span className="absolute left-2 top-2 rounded-full bg-ink/65 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm sm:left-3 sm:top-3">
            Good in {MONTH_SHORT[m]}
          </span>
        )}
        <RouteSpark stops={journey.stops} className="absolute right-2 top-2 h-10 w-10 rounded-full bg-black/35 p-1 text-white/90 backdrop-blur-sm sm:right-3 sm:top-3 sm:h-14 sm:w-14 sm:p-1.5" />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/90 to-transparent px-4 pb-5 pt-10 text-white">
          <p className="text-[13px] font-medium text-white/90">{THEME_LABEL[journey.theme]}</p>
          <h3 className="mt-1 text-[23px] font-medium leading-tight tracking-tight">{trip.title}</h3>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] font-medium text-white/90">
            <span>{journey.days} days</span>
            <span className="hidden sm:inline">{journey.stops.length} {journey.stops.length === 1 ? 'stop' : 'stops'}</span>
            {journey.topAltitude && (
              <span className="inline-flex items-center gap-1"><Mountain size={12} aria-hidden />{journey.topAltitude.toLocaleString('en')} m</span>
            )}
            <span className="inline-flex items-center gap-1" aria-label={`Travel by ${journey.modes.join(', ')}`}>
              {journey.modes.slice(0, 4).map((m) => {
                const Icon = MODE_ICON[m]
                return <Icon key={m} size={13} aria-hidden />
              })}
            </span>
          </div>
        </div>
      </div>
    </Link>
  )
}
