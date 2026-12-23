import { ArrowUpRight, ShieldCheck } from 'lucide-react'
import type { VerifiedSource } from '@/lib/verified'
import { formatVerifiedDate } from '@/lib/verified'
import { cn } from '@/lib/utils'

const focusRing =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2'

/** Cites the authority behind a figure or claim — a link when one exists. */
export function SourceNote({ source, className }: { source: VerifiedSource; className?: string }) {
  if (!source.url) {
    return (
      <span className={cn('text-sm font-semibold text-faint', className)}>Source: {source.label}</span>
    )
  }
  return (
    <a
      href={source.url}
      target="_blank"
      rel="noreferrer"
      className={cn(
        'inline-flex items-center gap-1 rounded text-sm font-semibold text-brand-600 underline underline-offset-2 transition hover:text-brand-700',
        focusRing,
        className,
      )}
    >
      {source.label} <ArrowUpRight size={13} />
    </a>
  )
}

/**
 * Honest freshness marker: the real date the data was last hand-checked.
 * Pass only a genuine verification date — never a live/auto timestamp, and
 * never label cached or manually-entered data as "live".
 */
export function VerifiedBadge({
  date,
  label = 'Checked',
  className,
}: {
  date: string
  label?: string
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full bg-verified/10 px-2.5 py-1 text-xs font-semibold text-verified',
        className,
      )}
    >
      <ShieldCheck size={13} /> {label} <time dateTime={date}>{formatVerifiedDate(date)}</time>
    </span>
  )
}
