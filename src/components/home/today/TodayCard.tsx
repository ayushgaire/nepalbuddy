import { Link } from 'react-router-dom'
import { ArrowRight, Sun, Home } from 'lucide-react'
import { destinations } from '@/data/destinations'
import type { TodayActivity } from '@/data/today'

/** One photo-led "what to do" pick. Image and plan link come from the catalogue
 *  entry the activity points to, so nothing here is fabricated. */
export default function TodayCard({ activity }: { activity: TodayActivity }) {
  const dest = destinations.find((d) => d.slug === activity.slug)
  const indoor = activity.kind === 'indoor'

  return (
    <article className="group overflow-hidden rounded-token-xl border border-line bg-surface shadow-card transition hover:shadow-lift">
      <Link to={`/destinations/${activity.slug}`} className="block">
        <div className="relative aspect-[16/10] overflow-hidden bg-paper">
          {dest?.image && (
            <img
              src={dest.image}
              alt={dest.name}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
            />
          )}
          <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-surface/95 px-2.5 py-1 text-[11px] font-semibold text-ink shadow-sm backdrop-blur">
            {indoor ? <Home size={12} className="text-brand-600" /> : <Sun size={12} className="text-brand-600" />}
            {indoor ? 'Sheltered' : 'Outdoor'}
          </span>
        </div>
      </Link>

      <div className="p-4 sm:p-5">
        <h3 className="h-luxe text-[19px] leading-tight text-ink-900">{activity.title}</h3>
        <p className="mt-2 text-[13.5px] leading-relaxed text-muted">{activity.why}</p>
        <Link
          to={`/destinations/${activity.slug}`}
          className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-semibold text-brand-600 transition hover:gap-2.5 hover:text-brand-700"
        >
          View plan <ArrowRight size={15} aria-hidden />
        </Link>
      </div>
    </article>
  )
}
