import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Search, Heart, Menu, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { LogoMark } from '@/components/Logo'
import { useWishlist } from '@/context/WishlistContext'
import { useAuth } from '@/context/AuthContext'

const NAV = [
  { to: '/explore', label: 'Explore' },
  { to: '/plan', label: 'Plan' },
  { to: '/readiness', label: 'Readiness' },
  { to: '/conditions', label: 'Nepal Now' },
  { to: '/activities', label: 'Activities' },
  { to: '/agencies', label: 'Trek Agencies' },
  { to: '/hotels', label: 'Hotels' },
  { to: '/permits', label: 'Traveller Info' },
]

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

  // Guests get "Build my trip" as the primary CTA, which already points at /plan,
  // so drop the duplicate "Plan" nav link for them.
  const navItems = user ? NAV : NAV.filter((item) => item.to !== '/plan')

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 border-b border-ink-900/[0.07] bg-white transition-shadow duration-300',
        scrolled ? 'shadow-md' : 'shadow-sm',
      )}
    >
      <nav className="container-px flex h-16 items-center justify-between gap-4 max-[374px]:gap-1 max-[374px]:px-3">
        <Link to="/" className="flex shrink-0 items-center gap-2.5 max-[374px]:gap-1.5" aria-label="NepalBuddy — home">
          <LogoMark size={38} className="max-[374px]:max-h-7" />
          <span className="flex items-end text-[19px] font-extrabold tracking-tight max-[374px]:text-base">
            <span className={onDark ? 'text-white' : 'text-ink-900'}>Nepal</span>
            <span className="text-brand-500">Buddy</span>
          </span>
        </Link>

        <div className="hidden items-center gap-1 min-[1200px]:flex">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  'whitespace-nowrap rounded-full px-2.5 py-2 text-sm font-semibold transition',
                  onDark
                    ? 'text-white/85 hover:bg-white/10 hover:text-white'
                    : isActive
                      ? 'bg-brand-50 text-brand-700'
                      : 'text-ink-600 hover:bg-ink-900/5 hover:text-ink-900',
                  isActive && onDark && 'text-white',
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <Link
            to="/search"
            aria-label="Search"
            className={cn(
              'grid h-9 w-9 place-items-center rounded-full transition',
              onDark ? 'text-white hover:bg-white/10' : 'text-ink-700 hover:bg-ink-900/5',
            )}
          >
            <Search size={18} />
          </Link>
          <Link
            to="/saved"
            aria-label="Saved destinations"
            className={cn(
              'relative grid h-9 w-9 place-items-center rounded-full transition',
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

          <div className="ml-1 hidden items-center gap-2 md:flex">
            {user && isBusiness && (
              <Link
                to="/business"
                className={cn('text-sm font-semibold', onDark ? 'text-white/90 hover:text-white' : 'text-ink-700 hover:text-ink-900')}
              >
                Business
              </Link>
            )}
            {user && isAdmin && (
              <Link
                to="/admin"
                className={cn('text-sm font-semibold', onDark ? 'text-white/90 hover:text-white' : 'text-ink-700 hover:text-ink-900')}
              >
                Admin
              </Link>
            )}
            {user ? (
              <Link
                to="/account"
                className={cn('text-sm font-semibold', onDark ? 'text-white/90 hover:text-white' : 'text-ink-700 hover:text-ink-900')}
              >
                Account
              </Link>
            ) : (
              <Link
                to="/auth/login"
                className={cn('text-sm font-semibold', onDark ? 'text-white/90 hover:text-white' : 'text-ink-700 hover:text-ink-900')}
              >
                Sign in
              </Link>
            )}
            <Link to={user ? '/trips' : '/plan'} className="btn-primary text-sm">
              {user ? 'My trips' : 'Build my trip'}
            </Link>
          </div>

          <button
            onClick={() => setOpen((v) => !v)}
            type="button"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            className={cn(
              'grid h-9 w-9 place-items-center rounded-full transition min-[1200px]:hidden',
              onDark ? 'text-white hover:bg-white/10' : 'text-ink-700 hover:bg-ink-900/5',
            )}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-ink-900/10 bg-white min-[1200px]:hidden">
          <div className="container-px flex flex-col py-3">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'rounded-lg px-3 py-3 text-sm font-semibold transition',
                    isActive
                      ? 'bg-brand-50 text-brand-700'
                      : 'text-ink-700 hover:bg-ink-900/5',
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
            {user && isBusiness && (
              <NavLink to="/business" className="rounded-lg px-2 py-2.5 text-sm font-semibold text-ink-700 hover:bg-ink-900/5">
                Business dashboard
              </NavLink>
            )}
            {user && isAdmin && (
              <NavLink to="/admin" className="rounded-lg px-2 py-2.5 text-sm font-semibold text-ink-700 hover:bg-ink-900/5">
                Admin
              </NavLink>
            )}
            <div className={cn('mt-2 flex gap-2 border-t pt-3', 'border-ink-900/10')}>
              {user ? (
                <Link to="/account" className="btn-outline flex-1 text-sm">
                  Account
                </Link>
              ) : (
                <Link to="/auth/login" className="btn-outline flex-1 text-sm">
                  Sign in
                </Link>
              )}
              <Link to={user ? '/trips' : '/plan'} className="btn-primary flex-1 text-sm">
                {user ? 'My trips' : 'Build my trip'}
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
