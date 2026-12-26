import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import SmartImage from '@/components/SmartImage'
import { getDestination } from '@/data/destinations'
import { kindLabel, resolveItem, type ItemKind } from '@/lib/catalog'
import { card } from './styles'

/** One stop: what it is, where, and a link to its page. */
export default function StopCard({
  stop,
  children,
}: {
  stop: { id: string; kind: ItemKind; slug: string }
  children?: ReactNode
}) {
  const item = resolveItem(stop.kind, stop.slug)
  const duration = stop.kind === 'destination' ? getDestination(stop.slug)?.durationDays : undefined
  return (
    <li data-stop={stop.id} className={`${card} p-3`}>
      <div className="flex items-center gap-3">
        {item && (
          <SmartImage src={item.image} alt="" gradient={item.gradient} sizes="96px" className="hidden h-16 w-24 shrink-0 rounded-xl min-[420px]:block" />
        )}
        <div className="min-w-0 flex-1">
          {item?.href ? (
            <Link to={item.href} className="block break-words font-bold text-hub-ink underline-offset-4 hover:underline">
              {item.name}
            </Link>
          ) : (
            <span className="block font-bold text-hub-ink">
              {item?.name ?? 'This place is no longer in our directory'}
            </span>
          )}
          <p className="text-[13px] text-hub-muted">
            {kindLabel(stop.kind)}
            {item && <>, {item.sub}</>}
          </p>
          {duration && <p className="text-[13px] text-hub-muted">Listed as {duration.toLowerCase()}</p>}
        </div>
      </div>
      {children}
    </li>
  )
}
