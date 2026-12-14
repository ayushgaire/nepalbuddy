import { Link } from 'react-router-dom'
import { Clock, Mountain, Calendar } from 'lucide-react'
import type { Destination } from '@/data/types'
import { categoryGradient } from '@/lib/images'
import { formatPriceRange } from '@/lib/utils'
import SmartImage from './SmartImage'
import WishlistButton from './WishlistButton'

const difficultyColor: Record<string, string> = {
  Easy: 'text-emerald-600',
  Moderate: 'text-sky-600',
  Challenging: 'text-amber-600',
  Difficult: 'text-orange-600',
  Extreme: 'text-red-600',
}

export default function DestinationCard({ dest }: { dest: Destination }) {
  const price = formatPriceRange(dest.costPerDayMin, dest.costPerDayMax)
  return (
    <Link
      to={`/destinations/${dest.slug}`}
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-ink-900/[0.06] bg-white shadow-card transition hover:-translate-y-1 hover:shadow-lift"
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <SmartImage
          src={dest.image}
          alt={dest.name}
          gradient={categoryGradient(dest.category)}
          className="h-full w-full"
          imgClassName="group-hover:scale-105 transition-transform duration-700"
        />
        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/50 to-transparent" />
        <span className="absolute left-3 top-3 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-white backdrop-blur">
          {dest.category}
        </span>
        <WishlistButton slug={dest.slug} className="absolute right-3 top-3 h-9 w-9" />
        <span className="absolute bottom-3 left-3 text-xs font-medium text-white/90">{dest.region}</span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-[15px] font-bold leading-snug text-ink-900 group-hover:text-brand-600">
          {dest.name}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-ink-500">{dest.summary}</p>

        <div className="mb-3 mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[12px] text-ink-500">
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
        </div>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-ink-900/5 pt-3">
          {dest.difficulty ? (
            <span className={`text-[12px] font-semibold ${difficultyColor[dest.difficulty] ?? 'text-ink-500'}`}>
              {dest.difficulty}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-[12px] text-ink-400">
              <Calendar size={13} /> {dest.bestSeason}
            </span>
          )}
          {price && <span className="text-[12px] font-semibold text-ink-700">{price}</span>}
        </div>
      </div>
    </Link>
  )
}
