import { Link } from 'react-router-dom'
import { Mountain } from 'lucide-react'
import { photo } from '@/lib/images'
import Picture from '@/components/Picture'
import { MONTH_SHORT, nepalMonth, seasonFit, THEME_LABEL, type Journey } from '@/lib/journeys'
import { MODE_ICON } from './ModeChips'
import RouteSpark from './RouteSpark'

/* A journey as a tilting postcard: the photo, its real route shape, and the
   three facts a traveller scans for (how long, how high, how you get around). */
export default function JourneyCard({ journey, eager = false, month }: { journey: Journey; eager?: boolean; month?: number }) {
  const { trip } = journey
  const m = month ?? nepalMonth()
  return (
    <Link
      to={`/journeys/${trip.id}`}
      className="nb-tilt group block rounded-token-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
    >
      <div className="nb-tilt-inner relative overflow-hidden rounded-token-xl bg-ink shadow-card">
        <Picture
          src={photo(trip.photo, 800, 1000)}
          alt=""
          loading={eager ? 'eager' : 'lazy'}
          width={800}
          height={1000}
          className="aspect-[4/5] w-full object-cover opacity-95 transition duration-700 group-hover:scale-105"
        />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
        {seasonFit(journey, m) === 'good' && (
          <span className="absolute left-2 top-2 rounded-full bg-emerald-600/90 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-sm sm:left-3 sm:top-3">
            Good in {MONTH_SHORT[m]}
          </span>
        )}
        <RouteSpark stops={journey.stops} className="absolute right-2 top-2 h-10 w-10 rounded-full bg-black/35 p-1 text-white/90 backdrop-blur-sm sm:right-3 sm:top-3 sm:h-14 sm:w-14 sm:p-1.5" />
        <div className="absolute inset-x-0 bottom-0 rounded-t-2xl bg-ink/50 p-3 text-white backdrop-blur-md sm:p-4">
          <p className="hidden text-[11px] font-bold uppercase tracking-[0.14em] text-white/90 sm:block">{THEME_LABEL[journey.theme]}</p>
          <h3 className="h-luxe text-[17px] leading-tight sm:mt-1 sm:text-[22px]">{trip.title}</h3>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-semibold text-white/85 sm:mt-2 sm:text-[12px]">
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
