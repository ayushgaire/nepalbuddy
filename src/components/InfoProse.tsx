import type { ReactNode } from 'react'

/** Shared layout for the static legal / info pages (Terms, Accessibility, Data & sources). */
export function Prose({ updated, children }: { updated?: string; children: ReactNode }) {
  return (
    <div className="container-px py-10 lg:py-14">
      <div className="max-w-2xl space-y-10">
        {children}
        {updated && (
          <p className="border-t border-line pt-6 text-xs text-faint">Last updated: {updated}</p>
        )}
      </div>
    </div>
  )
}

export function ProseSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="font-display text-xl font-bold text-ink-900">{title}</h2>
      <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-ink-600">{children}</div>
    </section>
  )
}
