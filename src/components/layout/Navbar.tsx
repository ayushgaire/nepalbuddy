import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Luggage, Menu, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { LogoMark } from '@/components/Logo'
import NavMenu from '@/components/layout/NavMenu'
import { useWishlist } from '@/context/WishlistContext'
import { useFlightRoutes } from '@/lib/flightRoutes'
import { PRIMARY_NAV } from '@/lib/siteMap'

/** Whether a nav target is the page on screen. Query and hash count, so
    Explore, Nature and the home page's Flights tab light up one at a time. */
function isCurrent(to: string, pathname: string, search: string): boolean {
  const [path, query = ''] = to.split('#')[0].split('?')
  if (path !== pathname) return false
  const want = new URLSearchParams(query)
  const have = new URLSearchParams(search)
  if ([...want].some(([k, v]) => have.get(k) !== v)) return false
  // Plain "Explore" is not current while its Nature view is.
  return !(path === '/explore' && !want.has('theme') && have.has('theme'))
}

/** Following a link to the section already in the address bar doesn't scroll
    by itself, so do it here. */
function scrollToHash(to: string) {
  const id = to.split('#')[1]
  if (id) document.getElementById(id)?.scrollIntoView({ block: 'start' })
}

export default function Navbar() {
  const { pathname, search } = useLocation()
  const [open, setOpen] = useState(false)
  const header = useRef<HTMLElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const { saved } = useWishlist()
  const routes = useFlightRoutes()
  const count = saved.length + routes.length
  const current = (to: string) => isCurrent(to, pathname, search)

  useEffect(() => setOpen(false), [pathname, search])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      toggle.current?.focus()
    }
    const onDown = (e: MouseEvent) => {
      if (!header.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onDown)
    }
  }, [open])

  const go = (to: string) => {
    setOpen(false)
    scrollToHash(to)
  }

  return (
    <header ref={header} className="hub no-print fixed inset-x-0 top-0 z-50 border-b border-hub-line bg-hub-surface">
      <div className="container-px flex h-16 items-center justify-between gap-3 max-[429px]:gap-2 max-[429px]:px-3 lg:h-[74px]">
        <Link to="/" aria-label="NepalBuddy home" className="flex min-h-11 shrink-0 items-center gap-2.5 rounded-lg max-[429px]:gap-1.5">
          <LogoMark size={40} className="max-[429px]:max-h-8 max-[339px]:max-h-7" />
          <span className="text-[21px] font-extrabold tracking-tight max-[429px]:text-[18px] max-[339px]:text-[16px]">
            <span className="text-hub-ink">Nepal</span>
            <span className="text-hub-accent">Buddy</span>
          </span>
        </Link>

        <nav aria-label="Main" className="ml-auto hidden items-center lg:flex xl:mr-2">
          {PRIMARY_NAV.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              onClick={() => go(l.to)}
              aria-current={current(l.to) ? 'page' : undefined}
              className="inline-flex min-h-11 items-center rounded-full px-2 text-[14px] font-semibold xl:px-3 xl:text-[14.5px] text-hub-ink transition hover:bg-hub-soft aria-[current=page]:bg-hub-soft aria-[current=page]:text-hub-forest"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 max-[429px]:gap-1">
          <Link
            to="/plan"
            aria-label={count ? `My trip, ${count} saved` : 'My trip, nothing saved yet'}
            className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full border border-hub-line bg-hub-surface pl-4 pr-2.5 text-[14.5px] font-bold text-hub-ink transition hover:border-hub-forest max-[429px]:pl-3 max-[339px]:gap-1.5 max-[339px]:pl-2.5 max-[339px]:pr-2"
          >
            <Luggage size={17} aria-hidden className="max-[429px]:hidden max-[339px]:block" />
            {/* The smallest phones show the icon and count only. */}
            <span className="max-[339px]:hidden">My trip</span>
            <span
              aria-hidden
              className={cn(
                'grid h-6 min-w-6 place-items-center rounded-full px-1.5 text-xs font-bold',
                count ? 'bg-hub-accent text-white' : 'bg-hub-soft text-hub-muted',
              )}
            >
              {count}
            </span>
          </Link>
          <button
            ref={toggle}
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="site-menu"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-hub-ink transition hover:bg-hub-soft"
          >
            {open ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </div>

      {open && <NavMenu onNavigate={go} currentFor={current} />}
    </header>
  )
}
