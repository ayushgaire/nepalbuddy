import { Link } from 'react-router-dom'
import { ArrowRight, Sun, Home } from 'lucide-react'
import type { TodayActivity } from '@/data/today'

/** One compact "what to do" pick as a clean numbered row — no photo thumbnail.
 *  A numbered badge (matching the map pin) sits beside the title, condition and a
 *  short reason, with the catalogue detail link below. Hovering or focusing the row
 *  activates it, which highlights the matching pin on the map. Nothing is fabricated:
 *  the title, reason and link all come from the catalogue entry the pick points to. */
export default function TodayCard({
  activity,
  index,
  selected,
  onActivate,
}: {
  activity: TodayActivity
  index: number
  selected: boolean
  onActivate: () => void
}) {
  const indoor = activity.kind === 'indoor'
  const kindLabel = indoor ? 'Sheltered' : 'Outdoor'
  const to = `/destinations/${activity.slug}`

  return (
    <article
      onMouseEnter={onActivate}
      onFocusCapture={onActivate}
      className={
        'group flex gap-4 rounded-token-lg px-2 py-3.5 transition ' +
        (selected ? 'bg-brand-500/[0.05]' : 'hover:bg-ink-900/[0.025]')
      }
    >
      {/* Numbered badge — matches the map pin for this pick */}
      <span
        aria-hidden
        className={
          'mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border text-[13px] font-bold tabular-nums transition ' +
          (selected
            ? 'border-brand-500 bg-brand-500 text-white'
            : 'border-brand-500/50 text-brand-700 group-hover:border-brand-500')
        }
      >
        {index}
      </span>

      <div className="min-w-0 flex-1">
        <h3 className="h-luxe text-[18px] leading-snug text-ink-900 sm:text-[19px]">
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
          See the place <ArrowRight size={14} aria-hidden />
        </Link>
      </div>
    </article>
  )
}
