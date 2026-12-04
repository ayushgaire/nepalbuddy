import { Link } from 'react-router-dom'
import type { LucideIcon } from 'lucide-react'

/**
 * Shared, brand-tinted empty state for pages with nothing to show yet
 * (empty plan, empty shortlist, no search results).
 */
export default function EmptyState({
  icon: Icon,
  title,
  description,
  ctaTo,
  ctaLabel,
}: {
  icon: LucideIcon
  title: string
  description: string
  ctaTo?: string
  ctaLabel?: string
}) {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-ink-900/[0.06] bg-gradient-to-br from-brand-50 via-white to-white px-6 py-20 text-center">
      {/* soft decorative glow */}
      <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-brand-500/[0.07] blur-2xl" />
      <div className="relative">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-brand-500/10 text-brand-600 ring-1 ring-brand-500/15">
          <Icon size={28} />
        </span>
        <h2 className="font-display mt-6 text-xl font-bold text-ink-900">{title}</h2>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-ink-500">{description}</p>
        {ctaTo && ctaLabel && (
          <Link to={ctaTo} className="btn-primary mt-7">
            {ctaLabel}
          </Link>
        )}
      </div>
    </div>
  )
}
