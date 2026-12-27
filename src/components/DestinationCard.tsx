import { Link } from 'react-router-dom'
import { Clock, Mountain, Calendar } from 'lucide-react'
import type { Destination } from '@/data/types'
import { categoryGradient } from '@/lib/images'
import SmartImage from './SmartImage'
import WishlistButton from './WishlistButton'

export default function DestinationCard({ dest }: { dest: Destination }) {
  return (
    <article className="relative h-full">
      <Link
        to={`/destinations/${dest.slug}`}
        className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-white transition-colors hover:border-ink-900/30"
      >
        <div className="relative aspect-[4/3] overflow-hidden">
          <SmartImage
            src={dest.image}
            alt=""
            gradient={categoryGradient(dest.category)}
            className="h-full w-full"
            imgClassName="motion-safe:group-hover:scale-[1.025] transition-transform duration-300"
          />
          <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-ink/80 to-transparent" />
          <span className="absolute left-3 top-3 rounded-full max-w-[70%] bg-ink/65 px-3 py-1 text-xs font-medium text-white backdrop-blur">
            {dest.category}
          </span>
          <span className="absolute bottom-3 left-3 text-sm font-medium text-white">{dest.region}</span>
        </div>

        <div className="flex flex-1 flex-col p-4">
          <h3 className="text-[21px] font-semibold leading-snug tracking-[-0.04em] text-ink-900 group-hover:text-brand-600">
            {dest.name}
          </h3>
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted">{dest.summary}</p>

          <div className="mt-auto pt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[13px] text-muted">
            {dest.durationDays && (
              <span className="inline-flex items-center gap-1">
                <Clock size={13} /> {dest.durationDays}
              </span>
            )}
            {dest.maxAltitude && (
              <span className="inline-flex items-center gap-1">
                <Mountain size={13} /> {dest.maxAltitude}
              </span>
            )}

            {dest.difficulty ? (
              <span className="font-medium text-ink">
                {dest.difficulty}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[13px] text-muted">
                <Calendar size={13} /> {dest.bestSeason}
              </span>
            )}
          </div>
        </div>
      </Link>
      <WishlistButton slug={dest.slug} className="absolute right-2 top-2 size-11" />
    </article>
  )
}
