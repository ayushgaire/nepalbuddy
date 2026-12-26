import { Link } from 'react-router-dom'
import { ArrowRight, CalendarPlus, Heart, MapPin } from 'lucide-react'
import SmartImage from '@/components/SmartImage'
import { useWishlist } from '@/context/WishlistContext'
import { downloadEvent } from '@/lib/eventCalendar'
import { cn } from '@/lib/utils'
import type { DiscoverCardData } from './cards'

// Sits above the card-wide "Details" link so it stays its own target.
const action = 'absolute right-3 top-3 z-10 grid h-11 w-11 place-items-center rounded-full bg-white text-hub-ink shadow-sm transition hover:bg-hub-soft'

export default function DiscoverCard({ card }: { card: DiscoverCardData }) {
  const { isSaved, toggle } = useWishlist()
  const { saveSlug, event } = card
  const saved = saveSlug ? isSaved(saveSlug) : false

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-hub-line bg-hub-surface transition hover:border-hub-forest/50">
      <div className="relative">
        <SmartImage
          src={card.image}
          alt=""
          sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 280px"
          className="aspect-[14/9] w-full"
        />
        <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-bold text-hub-ink">{card.pill}</span>
        {card.imageNote && (
          <span className="absolute bottom-2 right-2 rounded-md bg-black/60 px-2 py-0.5 text-[11px] font-medium text-white">{card.imageNote}</span>
        )}
        {saveSlug && (
          <button
            type="button"
            onClick={() => toggle(saveSlug)}
            aria-pressed={saved}
            aria-label={`Save ${card.title}`}
            title={saved ? 'Saved to My trip' : 'Save to My trip'}
            className={action}
          >
            <Heart size={19} aria-hidden className={cn(saved && 'fill-hub-accent text-hub-accent')} />
          </button>
        )}
        {event && (
          <button
            type="button"
            onClick={() => downloadEvent(event)}
            aria-label={`Add ${card.title} to your calendar`}
            title="Add to calendar"
            className={action}
          >
            <CalendarPlus size={19} aria-hidden />
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="flex items-center gap-1.5 text-[13px] font-bold text-hub-forest">
          <MapPin size={14} className="shrink-0" aria-hidden />
          <span className="truncate">{card.place}</span>
        </p>
        <h3 className="mt-2 font-display text-[22px] font-medium leading-tight text-hub-ink">{card.title}</h3>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-hub-muted">{card.text}</p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-3">
          <span className="text-xs text-hub-muted">{card.footnote}</span>
          <Link
            to={card.href}
            aria-label={`Details: ${card.title}`}
            className="inline-flex min-h-11 shrink-0 items-center gap-1.5 text-sm font-bold text-hub-accent after:absolute after:inset-0 after:content-['']"
          >
            Details <ArrowRight size={16} aria-hidden className="transition group-hover:translate-x-0.5 motion-reduce:transition-none" />
          </Link>
        </div>
      </div>
    </article>
  )
}
