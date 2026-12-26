import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ExternalLink } from 'lucide-react'

export const card = 'rounded-2xl border border-hub-line bg-hub-surface'
export const textLink = 'inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-hub-forest underline underline-offset-4'
export const subheading = 'font-display text-[22px] font-medium leading-tight text-hub-ink'

/** One anchored block of a destination hub. */
export function HubSection({
  id,
  eyebrow,
  title,
  intro,
  children,
}: {
  id: string
  eyebrow: string
  title: string
  intro?: ReactNode
  children: ReactNode
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-32 border-t border-hub-line py-10 first:border-t-0 lg:scroll-mt-36 lg:py-12">
      <p className="text-[13px] font-bold uppercase tracking-[0.18em] text-brand-500">{eyebrow}</p>
      <h2 id={`${id}-title`} tabIndex={-1} className="mt-2 font-display text-[28px] font-medium leading-tight tracking-[-0.015em] text-hub-ink sm:text-[34px]">
        {title}
      </h2>
      {intro && <p className="mt-2 max-w-2xl text-hub-muted">{intro}</p>}
      <div className="mt-6">{children}</div>
    </section>
  )
}

export function ExternalTextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={textLink}>
      {children} <ExternalLink size={13} className="shrink-0" aria-hidden />
    </a>
  )
}

/** Honest "we have nothing on file" block, always with somewhere to go next. */
export function EmptyNote({ children, to, action }: { children: ReactNode; to: string; action: string }) {
  return (
    <div className={`${card} border-dashed p-5`}>
      <p className="text-hub-muted">{children}</p>
      <Link to={to} className={textLink}>
        {action}
      </Link>
    </div>
  )
}
