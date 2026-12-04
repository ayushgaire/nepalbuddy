import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Compass } from 'lucide-react'

/**
 * Persistent primary call-to-action, mobile only.
 * Slides up once the user scrolls past the hero, so it never covers the fold.
 */
export default function MobileCTA() {
  const [show, setShow] = useState(false)

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 520)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-40 lg:hidden transition-transform duration-300 ${
        show ? 'translate-y-0' : 'translate-y-full'
      }`}
    >
      <div className="mx-3 mb-3 flex items-center gap-2 rounded-2xl border border-white/10 bg-ink-950/95 p-2 shadow-lift backdrop-blur">
        <Link
          to="/explore"
          className="flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-white/90"
        >
          <Compass size={16} /> Explore
        </Link>
        <Link
          to="/plan"
          className="btn-primary flex-1 px-3 py-2.5 text-sm"
        >
          Plan my trip <ArrowRight size={16} />
        </Link>
      </div>
    </div>
  )
}
