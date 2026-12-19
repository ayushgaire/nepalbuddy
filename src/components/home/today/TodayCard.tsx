import { Link } from 'react-router-dom'
import { ArrowRight, Sun, Home } from 'lucide-react'
import { destinations } from '@/data/destinations'
import type { TodayActivity } from '@/data/today'

/** One compact "what to do" pick: a small landscape thumbnail beside the text.
 *  Image and plan link come from the catalogue entry the activity points to, so
 *  nothing here is fabricated. Hovering or focusing the row activates it, which
 *  highlights the matching numbered pin on the map. */
export default function TodayCard({
  activity,
  selected,
  onActivate,
}: {
  activity: TodayActivity
  selected: boolean
  onActivate: () => void
}) {
  const dest = destinations.find((d) => d.slug === activity.slug)
  const indoor = activity.kind === 'indoor'
  const kindLabel = indoor ? 'Sheltered' : 'Outdoor'
  const to = `/destinations/${activity.slug}`

  return (
    <article
      onMouseEnter={onActivate}
      onFocusCapture={onActivate}
      className={
        'group flex gap-4 rounded-token-xl p-2 transition ' +
        (selected
          ? 'bg-brand-500/[0.06] ring-1 ring-brand-500/25'
          : 'ring-1 ring-transparent hover:bg-ink-900/[0.03]')
      }
    >
      <Link
        to={to}
        aria-label={activity.title}
        className="relative block h-24 w-36 shrink-0 overflow-hidden rounded-token-lg bg-paper sm:h-[104px] sm:w-40"
      >
        {dest?.image && (
          <img
            src={dest.image}
            alt={dest.name}
            width={160}
            height={104}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
          />
        )}
      </Link>

      <div className="min-w-0 flex-1 self-center">
        <h3 className="h-luxe text-[18px] leading-snug text-ink-900">
          <Link to={to} className="transition hover:text-brand-700">
            {activity.title}
          </Link>
        </h3>
        <p className="mt-0.5 inline-flex items-center gap-1.5 text-[12px] text-faint">
          {indoor ? (
            <Home size={12} className="text-brand-600" aria-hidden />
          ) : (
            <Sun size={12} className="text-brand-600" aria-hidden />
          )}
          {kindLabel}
          {activity.tag && <span aria-hidden>·</span>}
          {activity.tag && <span>{activity.tag}</span>}
        </p>
        <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-muted">{activity.why}</p>
        <Link
          to={to}
          className="mt-1.5 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-brand-600 transition hover:gap-2.5 hover:text-brand-700"
        >
          View plan <ArrowRight size={14} aria-hidden />
        </Link>
      </div>
    </article>
  )
}
