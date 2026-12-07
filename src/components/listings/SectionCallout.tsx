import { Mail } from 'lucide-react'

/**
 * "List your … on NepalBuddy" prompt placed immediately below each section's
 * listings. The button opens the user's mail client with a pre-filled subject.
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
    <div className="mt-10 rounded-2xl border border-brand-500/20 bg-brand-500/[0.05] p-6 text-center sm:p-8">
      <h2 className="font-display text-xl font-bold text-ink-900">{title}</h2>
      <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-ink-600">{children}</p>
      <a href={href} className="btn-primary mt-5 inline-flex items-center gap-1.5 px-5 py-2.5 text-sm">
        <Mail size={15} /> {buttonLabel}
      </a>
    </div>
  )
}
