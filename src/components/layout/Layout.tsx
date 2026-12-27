import { lazy, Suspense, useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Navbar from './Navbar'
import Footer from './Footer'
import MobileCTA from './MobileCTA'
import SectionBar from './SectionBar'
import { sectionFor } from '@/lib/siteMap'

const HorizonFooter = import.meta.env.DEV ? lazy(() => import('@/pages/previews/HorizonFooter')) : null

export default function Layout() {
  const { pathname, hash, search } = useLocation()
  const horizon = HorizonFooter && pathname === '/' && new URLSearchParams(search).get('look') === 'horizon'

  useEffect(() => {
    if (hash) return
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [pathname, hash])

  // A link like /hotels#barahi-jungle-lodge should land on that stay. The
  // browser's own jump runs before the page has drawn it, and photos loading
  // above it push it down again, so wait for it, jump below the fixed header,
  // jump once more after the page settles, and mark it for a moment.
  useEffect(() => {
    if (!hash || hash.length < 2) return
    const id = decodeURIComponent(hash.slice(1))
    let tries = 0
    const timers: number[] = []
    const jump = (el: HTMLElement) =>
      window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 80, behavior: 'instant' as ScrollBehavior })
    const find = () => {
      const el = document.getElementById(id)
      if (!el) {
        if (tries++ < 20) timers.push(window.setTimeout(find, 100))
        return
      }
      jump(el)
      timers.push(window.setTimeout(() => jump(el), 450))
      el.classList.add('nb-hash-flash')
      timers.push(window.setTimeout(() => el.classList.remove('nb-hash-flash'), 2000))
    }
    find()
    return () => timers.forEach((t) => window.clearTimeout(t))
  }, [pathname, hash])

  const section = sectionFor(pathname)

  return (
    <div className="flex min-h-screen flex-col">
      <div className="print:hidden"><Navbar /></div>
      {/* On a section page the bar takes the header's place in the flow, so the
          page's own top padding (pt-16, or pt-24 on plain pages) is trimmed. */}
      {section && <SectionBar section={section} />}
      <main
        className={
          section
            ? 'flex-1 [&>.pt-16]:!pt-0 [&>.pt-24]:!pt-8 sm:[&>.pt-24]:!pt-10'
            // The header is 10px taller from lg up than the pt-16 pages allow
            // for. Home sets its own offset so its photo meets the header.
            : pathname === '/' ? 'flex-1' : 'flex-1 lg:pt-2.5'
        }
      >
        <Outlet />
      </main>
      <div className="print:hidden">
        {horizon && HorizonFooter ? (
          <Suspense fallback={null}>
            <HorizonFooter />
          </Suspense>
        ) : (
          <Footer />
        )}
      </div>
      {pathname === '/' && <MobileCTA />}
    </div>
  )
}
