import { useEffect, useRef } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { sectionLinks, type SiteSection } from '@/lib/siteMap'

export default function SectionBar({ section, belowPhoto = false }: { section: SiteSection; belowPhoto?: boolean }) {
  const links = sectionLinks(section)
  const row = useRef<HTMLDivElement>(null)
  const { pathname } = useLocation()
  // On a phone the row scrolls sideways: bring the current page's tab into view.
  useEffect(() => {
    const el = row.current
    const tab = el?.querySelector<HTMLElement>('[aria-current="page"]')
    if (el && tab) el.scrollLeft = tab.offsetLeft - el.clientWidth / 2 + tab.offsetWidth / 2
  }, [pathname])
  return (
    <nav aria-label={section.label} className={cn('no-print border-b border-line bg-surface', !belowPhoto && 'pt-16 lg:pt-[74px]')}>
      <div ref={row} className="container-px relative flex items-center overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <ul className="flex shrink-0 items-center gap-5 sm:gap-7">
          {links.map((l) => (
            <li key={l.to}>
              <NavLink
                to={l.to}
                end
                className={({ isActive }) =>
                  cn(
                    'inline-flex min-h-12 items-center whitespace-nowrap border-b-2 text-sm font-medium transition-colors focus-visible:outline-offset-[-3px]',
                    isActive ? 'border-current text-ink-900' : 'border-transparent text-muted hover:text-ink-900',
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
