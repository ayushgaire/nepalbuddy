import { useRef, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAutoScroll } from '@/hooks/useAutoScroll'

/* A compact horizontal "discovery rail" — the house pattern for browsing a set
   without an endless vertical stack (brief §D). One row that snap-scrolls on
   every screen, with keyboard-reachable prev/next controls on wider ones.
   Children are the cards; each should be a fixed-width <li> with snap-start. */

export default function DiscoveryRail({
  title,
  kicker,
  to,
  cta = 'See all',
  ariaLabel,
  children,
  className,
  autoScroll = false,
}: {
  title: ReactNode
  kicker?: ReactNode
  to?: string
  cta?: string
  ariaLabel?: string
  children: ReactNode
  className?: string
  /** Gently auto-advance the rail when idle (pauses on hover/touch/focus). */
  autoScroll?: boolean
}) {
  const railRef = useRef<HTMLUListElement>(null)
  useAutoScroll(railRef, { enabled: autoScroll })

  const nudge = (dir: 1 | -1) => {
    const el = railRef.current
    if (!el) return
    const card = el.querySelector<HTMLElement>('li')
    const step = card ? card.getBoundingClientRect().width + 16 : el.clientWidth * 0.8
    el.scrollBy({ left: dir * step, behavior: 'smooth' })
  }

  const showHeader = Boolean(title || to || kicker)
  return (
    <section className={className}>
      {showHeader && (
      <div className="mb-4 flex items-end justify-between gap-4">
        <div className="min-w-0">
          {kicker && <p className="mb-1 text-[13px] font-semibold text-brand-600">{kicker}</p>}
          <h2
            className="text-balance text-[22px] font-bold leading-tight text-ink sm:text-[26px]"
            style={{ fontFamily: 'Clash Display, Plus Jakarta Sans, sans-serif' }}
          >
            {title}
          </h2>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {to && (
            <Link
              to={to}
              className="hidden items-center gap-1.5 text-[14px] font-bold text-ink hover:text-brand-600 sm:inline-flex"
            >
              {cta} <ArrowRight size={16} />
            </Link>
          )}
          <div className="hidden gap-1.5 md:flex">
            <RailButton dir={-1} label="Scroll back" onClick={() => nudge(-1)} />
            <RailButton dir={1} label="Scroll forward" onClick={() => nudge(1)} />
          </div>
        </div>
      </div>
      )}

      <ul
        ref={railRef}
        aria-label={ariaLabel}
        className="no-scrollbar edge-fade-x -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-4 pb-1 sm:mx-0 sm:px-0"
      >
        {children}
      </ul>

      {to && (
        <Link
          to={to}
          className="mt-4 inline-flex items-center gap-1.5 text-[14px] font-bold text-ink hover:text-brand-600 sm:hidden"
        >
          {cta} <ArrowRight size={16} />
        </Link>
      )}
    </section>
  )
}

function RailButton({ dir, label, onClick }: { dir: 1 | -1; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="grid h-9 w-9 place-items-center rounded-full border border-line bg-surface text-ink transition hover:border-brand-500/40 hover:text-brand-600 active:scale-95"
    >
      {dir === -1 ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
    </button>
  )
}
