import { Link } from 'react-router-dom'
import { MapPin } from 'lucide-react'
import { placeFor } from '@/lib/placeFor'

/* The location line links to the place's own page when it names one, so a
   listing is never a dead end. */
export default function PlaceLine({ location, className = 'mt-2' }: { location: string; className?: string }) {
  const place = placeFor(location)
  return (
    <p className={`${className} flex items-center gap-1 text-[13px] text-ink-500`}>
      <MapPin size={12} className="shrink-0" aria-hidden />
      {place ? (
        <Link to={`/destinations/${place.slug}`} className="underline decoration-ink-300 underline-offset-2 hover:text-brand-700">
          {location}
        </Link>
      ) : (
        location
      )}
    </p>
  )
}
