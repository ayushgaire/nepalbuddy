import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'

// Let the browser handle touch and trackpad momentum. Only button presses
// align to a particular card, so a short swipe never snaps back to its start.
export default function DiscoveryRail({
  title,
  kicker,
  to,
  cta = 'See all',
  ariaLabel,
  children,
  className,
}: {
  title: ReactNode
  kicker?: ReactNode
  to?: string
  cta?: string
  ariaLabel?: string
  children: ReactNode
  className?: string
}) {
  const railRef = useRef<HTMLUListElement>(null)
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null)
  const [canGoBack, setCanGoBack] = useState(false)
  const [canGoForward, setCanGoForward] = useState(false)

  useEffect(() => {
    const rail = railRef.current
    if (!rail) return
    const update = () => {
      const hasCards = rail.childElementCount > 0
      setCanGoBack(hasCards && rail.scrollLeft > 1)
      setCanGoForward(hasCards && rail.scrollLeft + rail.clientWidth < rail.scrollWidth - 1)
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(rail)
    rail.addEventListener('scroll', update, { passive: true })
    return () => {
      observer.disconnect()
      rail.removeEventListener('scroll', update)
    }
  }, [children])

  function nudge(dir: 1 | -1) {
    const rail = railRef.current
    if (!rail) return
    const cards = Array.from(rail.children)
    if (!cards.length) return
    const start = cards[0].getBoundingClientRect().left
    const positions = cards.map(card => card.getBoundingClientRect().left - start)
    if (dir === -1) positions.reverse()
    const left = positions.find(x => (x - rail.scrollLeft) * dir > 1)
    rail.scrollTo({
      left: left ?? (dir === 1 ? rail.scrollWidth : 0),
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
  }

  return (
    <section className={className}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="min-w-0">
          {kicker && <p className="mb-1 text-[13px] font-semibold text-brand-600">{kicker}</p>}
          <h2 className="text-balance font-display text-[22px] font-bold leading-tight text-ink sm:text-[26px]">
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
          {(canGoBack || canGoForward) && (
            <>
              <RailButton dir={-1} disabled={!canGoBack} onClick={() => nudge(-1)} />
              <RailButton dir={1} disabled={!canGoForward} onClick={() => nudge(1)} />
            </>
          )}
        </div>
      </div>

      <ul
        ref={railRef}
        aria-label={ariaLabel}
        tabIndex={0}
        className="discovery-rail no-scrollbar flex select-none gap-4 overflow-x-auto overscroll-x-none py-1"
        onDragStart={e => e.preventDefault()}
        onPointerDown={e => {
          drag.current = e.pointerType === 'mouse' && e.button === 0
            ? { x: e.clientX, left: e.currentTarget.scrollLeft, moved: false }
            : null
        }}
        onPointerMove={e => {
          const start = drag.current
          if (!start || e.buttons !== 1 || e.pointerType !== 'mouse') return
          const dx = e.clientX - start.x
          if (!start.moved) {
            if (Math.abs(dx) < 5) return
            start.moved = true
            e.currentTarget.setPointerCapture(e.pointerId)
          }
          e.currentTarget.scrollLeft = start.left - dx
        }}
        onClickCapture={e => {
          // A drag can end over a card link. Preserve ordinary clicks and Enter.
          if (drag.current?.moved && e.detail > 0) {
            e.preventDefault()
            e.stopPropagation()
          }
          drag.current = null
        }}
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

function RailButton({ dir, disabled, onClick }: { dir: 1 | -1; disabled: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-label={dir === -1 ? 'Scroll back' : 'Scroll forward'}
      className="grid h-11 w-11 place-items-center rounded-full border border-line bg-surface text-ink transition enabled:hover:border-brand-500/40 enabled:hover:text-brand-600 enabled:active:scale-95 disabled:opacity-35"
    >
      {dir === -1 ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
    </button>
  )
}
