import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { HubSectionLink } from '@/lib/destinationHub'

/* Just below where a jump lands (the sections' scroll-mt). */
const MARK_PX = 150

/** The section under the sticky bars, for marking the matching link. */
function useActiveSection(sections: HubSectionLink[]) {
  const [active, setActive] = useState(sections[0]?.id ?? '')
  const ids = sections.map((s) => s.id).join(',')

  useEffect(() => {
    const order = ids.split(',')
    let frame = 0
    // The last section whose top has passed the bars. Read from positions, so
    // an instant jump (Home, End, a deep link) can't leave a stale mark.
    const update = () => {
      frame = 0
      const passed = order.filter((id) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= MARK_PX)
      setActive(passed[passed.length - 1] ?? order[0])
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [ids])

  return active
}

export default function HubNav({
  name,
  slug,
  sections,
  onGo,
}: {
  name: string
  slug: string
  sections: HubSectionLink[]
  onGo: (id: string) => void
}) {
  const active = useActiveSection(sections)
  const row = useRef<HTMLUListElement>(null)

  // On a phone the row scrolls sideways: keep the current link in view.
  useEffect(() => {
    const el = row.current
    const chip = el?.querySelector<HTMLElement>('[aria-current]')
    if (el && chip) el.scrollLeft = chip.offsetLeft - el.clientWidth / 2 + chip.offsetWidth / 2
  }, [active])

  const click = (event: MouseEvent, id: string) => {
    // Leave open-in-new-tab and friends to the browser.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    onGo(id)
  }

  return (
    <nav aria-label={`${name} sections`} className="no-print sticky top-16 z-30 mt-6 border-y border-hub-line bg-hub-bg/95 backdrop-blur lg:top-[74px]">
      <div className="container-px flex items-center gap-3 py-1">
        <ul ref={row} className="no-scrollbar relative flex min-w-0 flex-1 gap-5 overflow-x-auto sm:gap-7">
          {sections.map((s) => (
            <li key={s.id} className="shrink-0">
              <a
                href={`?tab=${s.id}`}
                onClick={(e) => click(e, s.id)}
                aria-current={active === s.id ? 'location' : undefined}
                className={cn(
                  'inline-flex min-h-12 items-center whitespace-nowrap border-b-2 text-sm font-medium transition-colors focus-visible:outline-offset-[-3px]',
                  active === s.id ? 'border-current text-ink' : 'border-transparent text-muted hover:text-ink',
                )}
              >
                {s.label}
              </a>
            </li>
          ))}
        </ul>
        <Link
          to={`/plan?add=${slug}`}
          aria-label="Add to trip"
          className="btn-primary inline-flex min-h-11 shrink-0 items-center gap-1.5 px-3 py-0 text-sm sm:px-4"
        >
          <Plus size={16} aria-hidden /> <span className="hidden min-[420px]:inline">Add to trip</span>
        </Link>
      </div>
    </nav>
  )
}
