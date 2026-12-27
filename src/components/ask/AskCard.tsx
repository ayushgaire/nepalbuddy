import { Link } from 'react-router-dom'
import { Clock, MapPin, Mountain, Plus } from 'lucide-react'
import type { AskResultItem, SeasonFit } from '@/lib/search'
import { admissionPrices, foreignEntryFee, PRICE_CHECKED_ISO } from '@/data/travelPrices'
import { formatVerified } from '@/lib/trust'
import { localImage, categoryGradient } from '@/lib/images'
import SmartImage from '@/components/SmartImage'
import { cn } from '@/lib/utils'

/* A single result on the Ask Nepal board. A real catalogue place, with its
   season fit for this month and its entry fee where we have a sourced one —
   otherwise "Price not listed". */

const SEASON: Record<SeasonFit, { label: string; cls: string } | null> = {
  in: { label: 'In season now', cls: 'text-verified' },
  shoulder: { label: 'Shoulder season', cls: 'text-amber-600' },
  off: { label: 'Off season', cls: 'text-faint' },
  unknown: null,
}

export default function AskCard({ item, compact = false, seasonal = false }: {
  item: AskResultItem
  compact?: boolean
  seasonal?: boolean
}) {
  const season = SEASON[item.seasonFit]
  const fee = admissionPrices.find((p) => p.slug === item.slug)
  // Authentic local photo where we have one; otherwise a themed category gradient
  // — never a random stock placeholder, which would undercut the trust story.
  const local = localImage(item.slug)
  const caption = (
    <div className={seasonal ? 'px-3 pt-3 text-ink' : 'absolute inset-x-0 bottom-0 p-3 text-white drop-shadow'}>
      <h3 className="line-clamp-2 text-[15px] font-bold leading-tight">{item.name}</h3>
      <p className={cn('mt-1 flex items-center gap-1 text-xs font-medium', seasonal ? 'text-muted' : 'text-white/85')}>
        <MapPin size={13} className="shrink-0" /> {item.region}
      </p>
    </div>
  )
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-token-lg border border-line bg-surface transition hover:-translate-y-0.5 hover:shadow-card">
      <Link to={item.href} aria-label={`${item.name} — view guide`} className="absolute inset-0 z-10 rounded-token-lg focus-visible:-outline-offset-2" />
      <div
        className={cn('relative overflow-hidden', compact ? 'aspect-[16/10]' : 'aspect-[4/3]')}
        style={{ backgroundImage: categoryGradient(item.category) }}
      >
        <SmartImage src={local ?? ''} alt={item.name} gradient={categoryGradient(item.category)} className="h-full" />
        {!seasonal && <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/10" />}
        {!seasonal && season && (
          <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-[10.5px] font-bold">
            <span className={cn('inline-block h-1.5 w-1.5 rounded-full', seasonDot(item.seasonFit))} />
            <span className={season.cls}>{season.label}</span>
          </span>
        )}
        {!seasonal && caption}
      </div>
      {seasonal && caption}
      <div className="flex flex-1 flex-col gap-2 p-3">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] font-semibold text-muted">
          {item.durationDays && (
            <span className="inline-flex items-center gap-1"><Clock size={12} className="text-brand-500" /> {item.durationDays}</span>
          )}
          {item.difficulty && (
            <span className="inline-flex items-center gap-1"><Mountain size={12} className="text-brand-500" /> {item.difficulty}</span>
          )}
        </div>
        <p className="mt-auto text-[11.5px] leading-relaxed text-muted">
          {fee ? (
            <>
              <span className="font-bold text-ink">Entry {foreignEntryFee(fee)}</span>
              {' · '}
              <a href={fee.source} target="_blank" rel="noreferrer" className="relative z-20 underline">Nepal Tourism Board</a>
              , checked {formatVerified(PRICE_CHECKED_ISO)}
            </>
          ) : 'Price not listed'}
        </p>
        <div className="flex flex-wrap items-center gap-1.5">
          {!seasonal && (
            <Link to={`/plan?add=${encodeURIComponent(item.slug)}`} className="relative z-20 ml-auto inline-flex min-h-9 items-center gap-1 text-xs font-bold text-brand-700 hover:underline" aria-label={`Add ${item.name} to plan`}>
              <Plus size={14} /> Add to plan
            </Link>
          )}
        </div>
      </div>
    </article>
  )
}

function seasonDot(fit: SeasonFit): string {
  if (fit === 'in') return 'bg-verified'
  if (fit === 'shoulder') return 'bg-amber-500'
  return 'bg-faint'
}
