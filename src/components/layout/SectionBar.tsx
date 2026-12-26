import { useEffect, useRef } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { sectionLinks, type SiteSection } from '@/lib/siteMap'

/* A thin bar under the header on every page of a section (Plan, Things to
   do). It names the section and lists its pages, so a visitor can move from
   Permits to Costs to Arriving without opening the menu again. */
export default function SectionBar({ section }: { section: SiteSection }) {
  const links = sectionLinks(section)
  const row = useRef<HTMLDivElement>(null)
  const { pathname } = useLocation()
  // On a phone the row scrolls sideways: bring the current page's chip into view.
  useEffect(() => {
    const el = row.current
    const chip = el?.querySelector<HTMLElement>('[aria-current="page"]')
    if (el && chip) el.scrollLeft = chip.offsetLeft - el.clientWidth / 2 + chip.offsetWidth / 2
  }, [pathname])
  return (
    <nav aria-label={section.label} className="no-print border-b border-line bg-surface pt-16 lg:pt-[74px]">
      <div ref={row} className="container-px relative flex items-center gap-3 overflow-x-auto py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <span className="shrink-0 text-[11px] font-bold uppercase tracking-[0.14em] text-faint">{section.label}</span>
        <ul className="flex shrink-0 items-center gap-1.5">
          {links.map((l) => (
            <li key={l.to}>
              <NavLink
                to={l.to}
                end
                className={({ isActive }) =>
                  cn(
                    'inline-flex min-h-9 items-center whitespace-nowrap rounded-full px-3.5 text-[13px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500',
                    isActive ? 'bg-brand-600 text-white' : 'text-ink-700 hover:bg-ink-900/5',
                  )
                }
              >
                {l.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  )
}
