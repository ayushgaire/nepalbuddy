import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { starterTrips } from '@/data/starterTrips'
import SmartImage from '@/components/SmartImage'
import { photo } from '@/lib/images'

export default function StarterTrips() {
  return (
    <ul className="grid gap-4 sm:grid-cols-3">
      {starterTrips.map((trip) => (
        <li key={trip.id}>
          <Link to={`/plan?starter=${trip.id}`} className="group relative block overflow-hidden rounded-token-xl bg-ink text-white focus-visible:-outline-offset-4">
            <SmartImage src={photo(trip.photo)} alt={trip.region} className="aspect-[16/9] sm:aspect-[4/3]" imgClassName="motion-safe:group-hover:scale-[1.03]" />
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/55 to-black/5" />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 sm:p-5">
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-white/80">{trip.days.length} days · {trip.region}</p>
                <h3 className="mt-1 font-display text-lg font-bold leading-tight">{trip.title}</h3>
                <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-white/90">Use this plan</span>
              </div>
              <span aria-hidden className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/60 bg-black/30">
                <ArrowUpRight size={18} />
              </span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  )
}
