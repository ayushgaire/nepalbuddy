import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

export default function SectionHeader({
  eyebrow,
  title,
  subtitle,
  viewAllTo,
  viewAllLabel = 'View all',
}: {
  eyebrow?: string
  title: string
  subtitle?: string
  viewAllTo?: string
  viewAllLabel?: string
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
        <h2 className="font-display text-[26px] font-bold text-ink-900 sm:text-[34px]">{title}</h2>
        {subtitle && <p className="mt-2 max-w-xl text-[15px] text-ink-500">{subtitle}</p>}
      </div>
      {viewAllTo && (
        <Link
          to={viewAllTo}
          className="group inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-700"
        >
          {viewAllLabel}
          <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  )
}
