import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArrowRight, Route } from 'lucide-react'

/**
 * Persistent primary call-to-action, mobile only.
 * Slides up once the user scrolls past the hero, so it never covers the fold.
 */
export default function MobileCTA() {
  const [show, setShow] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 520)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Home has the trip finder and /journeys is the list itself: a second
  // "Find your journey" bar there would only repeat what is on screen.
  if (pathname === '/' || pathname.startsWith('/journeys')) return null

  return (
    <div
      className={`no-print fixed inset-x-0 bottom-0 z-40 lg:hidden transition-transform duration-300 ${
        show ? 'translate-y-0' : 'translate-y-full'
      }`}
    >
      <div className="mx-3 mb-3 rounded-2xl border border-white/10 bg-ink-950/95 p-2 shadow-lift backdrop-blur">
        <Link
          to="/journeys"
          className="btn-primary w-full px-3 py-3 text-sm"
        >
          <Route size={16} /> Find your journey <ArrowRight size={16} />
        </Link>
      </div>
    </div>
  )
}
