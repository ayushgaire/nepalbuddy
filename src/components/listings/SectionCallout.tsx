import { Mail } from 'lucide-react'

/**
 * "List your … on NepalBuddy" operator invitation placed below a section's
 * listings. Premium editorial panel (warm-stone) consistent with the homepage
 * invitation. The button opens the visitor's mail client; the address below is
 * copyable. Presentation + email only — no approval claims.
 */
export default function SectionCallout({
  title,
  children,
  buttonLabel,
  href,
}: {
  title: string
  children: React.ReactNode
  buttonLabel: string
  href: string
}) {
  return (
    <div className="mt-10 rounded-token-xl border border-brass-500/40 bg-surface px-6 py-8 text-center shadow-card sm:px-10 sm:py-10">
      <p className="eyebrow-luxe mb-3">For operators</p>
      <h2 className="h-luxe text-[24px] leading-tight text-ink-900 sm:text-[28px]">{title}</h2>
      <p className="mx-auto mt-3 max-w-xl text-[15px] leading-relaxed text-muted">{children}</p>
      <div className="mt-6 flex flex-col items-center gap-2">
        <a href={href} className="btn-primary">
          <Mail size={17} /> {buttonLabel}
        </a>
        <a
          href="mailto:team@codyza.com"
          className="select-all text-[13px] font-semibold text-brand-600 hover:text-brand-700"
        >
          team@codyza.com
        </a>
      </div>
    </div>
  )
}
