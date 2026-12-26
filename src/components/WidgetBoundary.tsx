import type { ReactNode } from 'react'
import { ErrorBoundary } from '@/components/ErrorBoundary'

interface WidgetBoundaryProps {
  children: ReactNode
  /** What failed, in the words shown to the traveller: "The map". */
  label: string
  /** An outside source that still answers the question, if we have one. */
  link?: { href: string; text: string }
  className?: string
}

/**
 * Keeps one failing widget (map, chart, live data) from taking down the page.
 * Also covers a lazy chunk that fails to download, hence the reload button:
 * React.lazy remembers a failed import, so only a reload can fetch it again.
 */
export default function WidgetBoundary({ children, label, link, className = '' }: WidgetBoundaryProps) {
  return (
    <ErrorBoundary
      reloadOnChunkError={false}
      fallback={() => (
        <div
          role="status"
          className={`flex flex-col items-center justify-center gap-2 bg-canvas p-5 text-center text-sm text-muted ${className}`}
        >
          <p>{label} is unavailable right now.</p>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 font-semibold">
            {link && (
              <a href={link.href} target="_blank" rel="noopener noreferrer" className="text-brand-700 underline">
                {link.text}
              </a>
            )}
            <button type="button" onClick={() => window.location.reload()} className="underline">
              Reload page
            </button>
          </div>
        </div>
      )}
    >
      {children}
    </ErrorBoundary>
  )
}
