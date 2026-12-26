import { Link } from 'react-router-dom'
import { Store } from 'lucide-react'

/**
 * Single source of truth for the "List Your Business" invitation shown across
 * the site. Points operators to the real business-registration flow — no more
 * "email us to get listed". Two presentations share one message:
 *  - default: full-width editorial panel below a section's listings
 *  - compact: sidebar card (e.g. the About page)
 */
export const LIST_BUSINESS_TITLE = 'List Your Business on NepalBuddy'
export const LIST_BUSINESS_BODY =
  'Create a free business account, submit your listing request, and our team will review your request and get back to you.'
export const LIST_BUSINESS_CTA = 'List Your Business'
export const LIST_BUSINESS_HREF = '/auth/register?type=business'

export default function ListYourBusiness({
  compact = false,
  className = '',
}: {
  compact?: boolean
  className?: string
}) {
  if (compact) {
    return (
      <div className={`rounded-token-xl border border-line bg-surface p-5 shadow-card ${className}`}>
        <h2 className="flex items-center gap-2 font-display text-lg font-bold text-ink-900">
          <Store size={18} className="text-brand-500" /> {LIST_BUSINESS_TITLE}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-600">{LIST_BUSINESS_BODY}</p>
        <Link to={LIST_BUSINESS_HREF} className="btn-primary mt-4 w-full justify-center">
          <Store size={16} /> {LIST_BUSINESS_CTA}
        </Link>
      </div>
    )
  }

  return (
    <div
      className={`mt-10 rounded-token-xl border border-brass-500/40 bg-surface px-6 py-8 text-center shadow-card sm:px-10 sm:py-10 ${className}`}
    >
      <p className="eyebrow-luxe mb-3">For operators</p>
      <h2 className="h-luxe text-[24px] leading-tight text-ink-900 sm:text-[28px]">{LIST_BUSINESS_TITLE}</h2>
      <p className="mx-auto mt-3 max-w-xl text-[15px] leading-relaxed text-muted">{LIST_BUSINESS_BODY}</p>
      <div className="mt-6 flex justify-center">
        <Link to={LIST_BUSINESS_HREF} className="btn-primary">
          <Store size={17} /> {LIST_BUSINESS_CTA}
        </Link>
      </div>
    </div>
  )
}
