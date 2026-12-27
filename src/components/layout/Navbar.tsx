import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Luggage, Menu, Search, ArrowRight, X } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { LogoMark } from '@/components/Logo'
import NavMenu from '@/components/layout/NavMenu'
import { useWishlist } from '@/context/WishlistContext'
import { useFlightRoutes } from '@/lib/flightRoutes'
import { PRIMARY_NAV } from '@/lib/siteMap'

/** Whether a nav target is the page on screen. Query and hash count, so
    Explore, Nature and the home page's Flights tab light up one at a time. */
function isCurrent(to: string, pathname: string, search: string, hash: string): boolean {
  if (to === '/#travel-desk')
    return pathname === '/' && hash === '#travel-desk' && !search.includes('desk=flights')
  if (to.includes('#') && pathname !== '/' && to.split('#')[1] !== hash.slice(1)) return false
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

export default function Navbar({ scenic = false }: { scenic?: boolean }) {
  const { pathname, search, hash } = useLocation()
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(() => window.scrollY > 30)
  const overPhoto = (pathname === '/' || scenic) && !scrolled && !open
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  const header = useRef<HTMLElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const { saved } = useWishlist()
  const routes = useFlightRoutes()
  const count = saved.length + routes.length
  const current = (to: string) => isCurrent(to, pathname, search, hash)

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
    <header
      ref={header}
      className="site-header hub no-print fixed inset-x-0 top-0 z-50"
      data-photo={overPhoto}
      data-at-top={!scrolled && !open}
    >
      <div className="site-navbar">
        <Link
          to="/"
          aria-label="NepalBuddy home"
          className="site-logo"
          onClick={() => {
            setOpen(false)
            if (pathname === '/') window.scrollTo({ top: 0 })
          }}
        >
          <LogoMark size={34} />
          NepalBuddy
        </Link>
        <nav aria-label="Main" className="hidden items-center lg:flex">
          {PRIMARY_NAV.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              onClick={() => go(l.to)}
              aria-current={current(l.to) ? 'page' : undefined}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="site-actions">
          <Link to="/?ask=1" aria-label="Search or ask Nepal" className="site-icon">
            <Search size={19} />
          </Link>
          <Link
            to="/plan"
            aria-label={count ? `My trip, ${count} saved` : 'My trip, nothing saved yet'}
            className="site-trip"
          >
            <Luggage size={17} aria-hidden />
            <span className="hidden min-[460px]:inline">My trip</span>
            {count > 0 && <span className="site-count">{count}</span>}
          </Link>
          <Link to={user ? '/account' : '/auth/login'} className="site-account">
            <ArrowRight size={26} /> {user ? 'Account' : 'Log in'}
          </Link>
          <button
            ref={toggle}
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="site-menu"
            className="site-icon"
          >
            {open ? <X size={21} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
      {open && <NavMenu onNavigate={go} currentFor={current} />}
    </header>
  )
}
