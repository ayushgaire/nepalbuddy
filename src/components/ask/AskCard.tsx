import { Link } from 'react-router-dom'
import { Clock, MapPin, Mountain } from 'lucide-react'
import type { AskResultItem, SeasonFit } from '@/lib/search'
import { Verified, Estimate } from '@/components/trust/TrustChips'
import { localImage, categoryGradient } from '@/lib/images'
import { cn } from '@/lib/utils'

/* A single result on the Ask Nepal board. A real catalogue place, with its
   season fit for this month, an estimated land cost, and the Verified mark —
   the three things a traveller actually weighs, made legible at a glance. */

const SEASON: Record<SeasonFit, { label: string; cls: string } | null> = {
  in: { label: 'In season now', cls: 'text-verified' },
  shoulder: { label: 'Shoulder season', cls: 'text-amber-600' },
  off: { label: 'Off season', cls: 'text-faint' },
  unknown: null,
}

export default function AskCard({
  item,
  compact = false,
  showVerified = true,
}: {
  item: AskResultItem
  compact?: boolean
  /** Per-card freshness stamp. Off in rails where the section states it once. */
  showVerified?: boolean
}) {
  const season = SEASON[item.seasonFit]
  const cost = item.costPerDay
  // Authentic local photo where we have one; otherwise a themed category gradient
  // — never a random stock placeholder, which would undercut the trust story.
  const local = localImage(item.slug)
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-token-lg border border-line bg-surface transition hover:-translate-y-0.5 hover:shadow-card">
      <Link to={item.href} aria-label={`${item.name} — view guide`} className="absolute inset-0 z-10" />
      <div
        className={cn('relative overflow-hidden', compact ? 'aspect-[16/10]' : 'aspect-[4/3]')}
        style={{ backgroundImage: categoryGradient(item.category) }}
      >
        {local && (
          <img
            src={local}
            alt={item.name}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-[1.04]"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/10" />
        {season && (
          <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-[10.5px] font-bold">
            <span className={cn('inline-block h-1.5 w-1.5 rounded-full', seasonDot(item.seasonFit))} />
            <span className={season.cls}>{season.label}</span>
          </span>
        )}
        <div className="absolute inset-x-0 bottom-0 p-3">
          <h3 className="line-clamp-2 text-[15px] font-bold leading-tight text-white drop-shadow">{item.name}</h3>
          <p className="mt-0.5 inline-flex items-center gap-1 text-[11.5px] font-medium text-white/85">
            <MapPin size={11} /> {item.region}
          </p>
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-3">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] font-semibold text-muted">
          {item.durationDays && (
            <span className="inline-flex items-center gap-1"><Clock size={12} className="text-brand-500" /> {item.durationDays}</span>
          )}
          {item.difficulty && (
            <span className="inline-flex items-center gap-1"><Mountain size={12} className="text-brand-500" /> {item.difficulty}</span>
          )}
        </div>
        {(cost || showVerified) && (
          <div className="mt-auto flex flex-wrap items-center gap-1.5">
            {cost ? (
              <Estimate>${cost.min}{cost.max && cost.max !== cost.min ? `–${cost.max}` : '+'}/day</Estimate>
            ) : null}
            {showVerified && <Verified />}
          </div>
        )}
      </div>
    </article>
  )
}

function seasonDot(fit: SeasonFit): string {
  if (fit === 'in') return 'bg-verified'
  if (fit === 'shoulder') return 'bg-amber-500'
  return 'bg-faint'
}
