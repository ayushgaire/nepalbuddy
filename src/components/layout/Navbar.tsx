import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Search, Heart, Menu, X, ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import { LogoMark } from '@/components/Logo'
import { useWishlist } from '@/context/WishlistContext'
import { useAuth } from '@/context/AuthContext'
import { PLAN, THINGS_TO_DO, type SiteGroup } from '@/lib/siteMap'

// Primary nav follows the trip in five items, like Visit Iceland, New Zealand
// and MySwitzerland: choose a journey, browse places, stay, find things to do,
// then the practical planning (flights and buses live there). Groups open a
// small panel; single entries are links. The right-hand button is the one
// way into your own trip.
type NavLeaf = { to: string; label: string; ne?: string }
type NavItem = NavLeaf | { label: string; items: NavLeaf[]; groups?: SiteGroup[] }

const cat = (c: string) => `/explore?cat=${encodeURIComponent(c)}`

const NAV: NavItem[] = [
  { to: '/journeys', label: 'Journeys', ne: 'यात्रा' },
  {
    label: 'Places',
    items: [
      { to: '/explore', label: 'All places' },
      { to: '/explore?view=map', label: 'On the map' },
      { to: cat('Treks'), label: 'Mountains & treks' },
      { to: cat('Wildlife & Safari'), label: 'Jungle & wildlife' },
      { to: cat('Heritage & Cities'), label: 'Old towns & cities' },
      { to: cat('Religious Sites'), label: 'Temples & sacred sites' },
      { to: cat('Lakes'), label: 'Lakes' },
    ],
  },
  { to: '/hotels', label: 'Stays' },
  // Things to do and Plan come from the site map, which also draws the bar
  // at the top of each of their pages. Plan is split by when you need it.
  { label: THINGS_TO_DO.label, items: THINGS_TO_DO.groups.flatMap((g) => g.links) },
  { label: PLAN.label, items: PLAN.groups.flatMap((g) => g.links), groups: PLAN.groups },
]

const isLeaf = (i: NavItem): i is NavLeaf => 'to' in i

// On phones, single links come first, then the grouped lists.
const MOBILE_NAV: NavItem[] = [...NAV.filter(isLeaf), ...NAV.filter((i) => !isLeaf(i))]

function NavGroup({ label, items, groups, onDark }: { label: string; items: NavLeaf[]; groups?: SiteGroup[]; onDark: boolean }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const location = useLocation()
  const here = location.pathname + location.search
  const active = items.some((i) => (i.to.includes('?') ? here === i.to : location.pathname === i.to))
  useEffect(() => setOpen(false), [location.pathname, location.search])
  useEffect(() => {
    if (!open) return
    const onDoc = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDoc)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])
  const id = `nav-${label.toLowerCase().replace(/[^a-z]+/g, '-')}`
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          'inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-2 text-sm font-semibold transition',
          focusRing,
          onDark ? 'text-white/85 hover:bg-white/10' : active ? 'bg-brand-50 text-brand-700' : 'text-ink-600 hover:bg-ink-900/5 hover:text-ink-900',
        )}
      >
        {label} <ChevronDown size={14} className={cn('transition', open && 'rotate-180')} aria-hidden />
      </button>
      {open && (
        <div id={id} className={cn('absolute top-full z-50 pt-2', groups ? 'right-0' : 'left-0')}>
          {groups ? (
            <div className="grid w-[28rem] grid-cols-2 gap-1 rounded-2xl border border-ink-900/10 bg-white p-2 shadow-lift">
              {groups.map((g) => (
                <div key={g.label}>
                  <p className="px-3 pb-1 pt-2 text-[11px] font-bold uppercase tracking-[0.14em] text-faint">{g.label}</p>
                  <ul>
                    {g.links.map((i) => (
                      <li key={i.to}>
                        <Link to={i.to} className={cn('block rounded-xl px-3 py-2.5 text-sm font-semibold text-ink-700 hover:bg-canvas hover:text-ink-900', focusRing)}>
                          {i.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          ) : (
            <ul className="min-w-56 rounded-2xl border border-ink-900/10 bg-white p-2 shadow-lift">
              {items.map((i) => (
                <li key={i.to}>
                  <Link to={i.to} className={cn('block rounded-xl px-3 py-2.5 text-sm font-semibold text-ink-700 hover:bg-canvas hover:text-ink-900', focusRing)}>
                    {i.label}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}

// Shared visible focus ring for keyboard users (WCAG 2.4.7).
const focusRing =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white'

export default function Navbar() {
  const location = useLocation()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const { saved } = useWishlist()
  const { user, isAdmin, isBusiness } = useAuth()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => setOpen(false), [location.pathname])

  // Clean, solid white header everywhere — dark text on light, orange CTA.
  const onDark = false

  return (
    <header
      className={cn(
        'no-print fixed inset-x-0 top-0 z-50 border-b border-ink-900/[0.07] bg-white transition-shadow duration-300',
        scrolled ? 'shadow-md' : 'shadow-sm',
      )}
    >
      <nav className="container-px flex h-16 items-center justify-between gap-4 max-[374px]:gap-1 max-[374px]:px-3">
        <Link to="/" className={cn('flex shrink-0 items-center gap-2.5 rounded-lg max-[374px]:gap-1.5', focusRing)} aria-label="NepalBuddy — home">
          <LogoMark size={38} className="max-[374px]:max-h-7" />
          <span className="flex items-end text-[19px] font-extrabold tracking-tight max-[374px]:text-base">
            <span className={onDark ? 'text-white' : 'text-ink-900'}>Nepal</span>
            <span className="text-brand-500">Buddy</span>
          </span>
        </Link>

        <div className="hidden items-center gap-1 min-[1120px]:flex">
          {NAV.map((item) =>
            isLeaf(item) ? (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'whitespace-nowrap rounded-full px-2.5 py-2 text-sm font-semibold transition',
                    focusRing,
                    onDark
                      ? 'text-white/85 hover:bg-white/10 hover:text-white'
                      : isActive
                        ? 'bg-brand-50 text-brand-700'
                        : 'text-ink-600 hover:bg-ink-900/5 hover:text-ink-900',
                  )
                }
              >
                {item.label}
              </NavLink>
            ) : (
              <NavGroup key={item.label} label={item.label} items={item.items} groups={item.groups} onDark={onDark} />
            ),
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <Link
            to="/?ask=1"
            aria-label="Search or ask Nepal"
            className={cn(
              'grid h-9 w-9 place-items-center rounded-full transition',
              focusRing,
              onDark ? 'text-white hover:bg-white/10' : 'text-ink-700 hover:bg-ink-900/5',
            )}
          >
            <Search size={18} />
          </Link>
          <Link
            to="/plan#saved"
            aria-label="Saved places, in My trip"
            className={cn(
              'relative grid h-9 w-9 place-items-center rounded-full transition',
              focusRing,
              onDark ? 'text-white hover:bg-white/10' : 'text-ink-700 hover:bg-ink-900/5',
            )}
          >
            <Heart size={18} />
            {saved.length > 0 && (
              <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-brand-500 px-1 text-[10px] font-bold text-white">
                {saved.length}
              </span>
            )}
          </Link>

          <div className="ml-1 hidden items-center gap-2 min-[1120px]:flex">
            {user && isBusiness && (
              <Link
                to="/business"
                className={cn('rounded px-1 text-sm font-semibold', focusRing, onDark ? 'text-white/90 hover:text-white' : 'text-ink-700 hover:text-ink-900')}
              >
                Business
              </Link>
            )}
            {user && isAdmin && (
              <Link
                to="/admin"
                className={cn('rounded px-1 text-sm font-semibold', focusRing, onDark ? 'text-white/90 hover:text-white' : 'text-ink-700 hover:text-ink-900')}
              >
                Admin
              </Link>
            )}
            {user ? (
              <Link
                to="/account"
                className={cn('rounded px-1 text-sm font-semibold', focusRing, onDark ? 'text-white/90 hover:text-white' : 'text-ink-700 hover:text-ink-900')}
              >
                Account
              </Link>
            ) : (
              <Link
                to="/auth/login"
                className={cn('rounded px-1 text-sm font-semibold', focusRing, onDark ? 'text-white/90 hover:text-white' : 'text-ink-700 hover:text-ink-900')}
              >
                Sign in
              </Link>
            )}
            <Link to="/plan" className={cn('btn-primary text-sm', focusRing)}>
              My trip
            </Link>
          </div>

          <button
            onClick={() => setOpen((v) => !v)}
            type="button"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-menu"
            className={cn(
              'grid h-9 w-9 place-items-center rounded-full transition min-[1120px]:hidden',
              focusRing,
              onDark ? 'text-white hover:bg-white/10' : 'text-ink-700 hover:bg-ink-900/5',
            )}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      {open && (
        <nav
          id="mobile-menu"
          aria-label="Main menu"
          className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-ink-900/10 bg-white min-[1120px]:hidden"
        >
          <div className="container-px flex flex-col py-3">
            {MOBILE_NAV.map((item) =>
              isLeaf(item) ? (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center justify-between rounded-lg px-3 py-3 text-[15px] font-bold transition',
                      focusRing,
                      isActive ? 'bg-brand-50 text-brand-700' : 'text-ink-900 hover:bg-ink-900/5',
                    )
                  }
                >
                  {item.label}
                  {item.ne && <span lang="ne" className="font-deva text-[14px] font-medium text-faint">{item.ne}</span>}
                </NavLink>
              ) : (
                <div key={item.label} className="mt-2 border-t border-ink-900/10 pt-2">
                  <p className="px-3 pb-1 pt-2 text-[11px] font-bold uppercase tracking-[0.14em] text-faint">{item.label}</p>
                  {item.groups ? (
                    <div className="grid grid-cols-2 gap-x-2">
                      {item.groups.map((g) => (
                        <div key={g.label}>
                          <p className="px-3 pb-0.5 pt-1 text-[12px] font-semibold text-muted">{g.label}</p>
                          {g.links.map((leaf) => (
                            <Link
                              key={leaf.to}
                              to={leaf.to}
                              onClick={() => setOpen(false)}
                              className={cn('block rounded-lg px-3 py-2.5 text-sm font-semibold text-ink-700 hover:bg-ink-900/5', focusRing)}
                            >
                              {leaf.label}
                            </Link>
                          ))}
                        </div>
                      ))}
                    </div>
                  ) : (
                  <div className="grid grid-cols-2">
                    {item.items.map((leaf) => (
                      <Link
                        key={leaf.to}
                        to={leaf.to}
                        onClick={() => setOpen(false)}
                        className={cn('rounded-lg px-3 py-2.5 text-sm font-semibold text-ink-700 hover:bg-ink-900/5', focusRing)}
                      >
                        {leaf.label}
                      </Link>
                    ))}
                  </div>
                  )}
                </div>
              ),
            )}
            {user && isBusiness && (
              <NavLink to="/business" onClick={() => setOpen(false)} className={cn('rounded-lg px-3 py-3 text-sm font-semibold text-ink-700 hover:bg-ink-900/5', focusRing)}>
                Business dashboard
              </NavLink>
            )}
            {user && isAdmin && (
              <NavLink to="/admin" onClick={() => setOpen(false)} className={cn('rounded-lg px-3 py-3 text-sm font-semibold text-ink-700 hover:bg-ink-900/5', focusRing)}>
                Admin
              </NavLink>
            )}
            <div className="mt-2 flex gap-2 border-t border-ink-900/10 pt-3">
              {user ? (
                <Link to="/account" onClick={() => setOpen(false)} className={cn('btn-outline flex-1 text-sm', focusRing)}>
                  Account
                </Link>
              ) : (
                <Link to="/auth/login" onClick={() => setOpen(false)} className={cn('btn-outline flex-1 text-sm', focusRing)}>
                  Sign in
                </Link>
              )}
              <Link to="/plan" onClick={() => setOpen(false)} className={cn('btn-primary flex-1 text-sm', focusRing)}>
                My trip
              </Link>
            </div>
          </div>
        </nav>
      )}
    </header>
  )
}
