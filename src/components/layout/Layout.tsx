import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Navbar from './Navbar'
import Footer from './Footer'
import MobileCTA from './MobileCTA'
import SectionBar from './SectionBar'
import { sectionFor } from '@/lib/siteMap'

export default function Layout() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (hash) return
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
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
            : 'flex-1'
        }
      >
        <Outlet />
      </main>
      <div className="print:hidden"><Footer /></div>
      {pathname === '/' && <MobileCTA />}
    </div>
  )
}
