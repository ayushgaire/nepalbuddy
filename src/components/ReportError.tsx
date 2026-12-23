import { MessageSquareWarning } from 'lucide-react'
import { cn } from '@/lib/utils'

/**
 * Subtle "report incorrect information" link for data-heavy pages, so no page is
 * a dead end when a detail is wrong. Uses a prefilled mailto (works regardless
 * of whether the /about report form is deployed yet) and includes the current
 * page URL plus an optional item label for context.
 */
export default function ReportError({ context, className }: { context?: string; className?: string }) {
  const page = typeof window !== 'undefined' ? window.location.href : ''
  const href =
    'mailto:team@codyza.com' +
    '?subject=' +
    encodeURIComponent('NepalBuddy correction' + (context ? ` — ${context}` : '')) +
    '&body=' +
    encodeURIComponent(
      (page ? `Page: ${page}\n` : '') +
        (context ? `Item: ${context}\n` : '') +
        'What is wrong:\n' +
        'What it should say (with a source if you have one):\n',
    )
  return (
    <a
      href={href}
      className={cn(
        'inline-flex items-center gap-1.5 rounded text-xs font-semibold text-faint transition hover:text-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2',
        className,
      )}
    >
      <MessageSquareWarning size={14} /> Report incorrect information
    </a>
  )
}
