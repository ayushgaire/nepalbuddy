import { Link } from 'react-router-dom'
import { Mountain, Store } from 'lucide-react'
import { LogoMark } from '@/components/Logo'
import { localImage } from '@/lib/images'
import Picture from '@/components/Picture'

/* Footer: a short set of links in two columns. Everything else is in the menu. */
const COLS = [
  {
    title: 'Your trip',
    links: [
      { label: 'Journeys', to: '/journeys' },
      { label: 'Places', to: '/explore' },
      { label: 'Stays', to: '/hotels' },
      { label: 'Experiences', to: '/experiences' },
      { label: 'Flights & buses', to: '/getting-around' },
      { label: 'When to go', to: '/when-to-go' },
    ],
  },
  {
    title: 'Help',
    links: [
      { label: 'Permits & safety', to: '/permits' },
      { label: 'Emergency numbers', to: '/permits#emergency' },
      { label: 'About & contact', to: '/about' },
      { label: 'Privacy', to: '/privacy' },
      { label: 'Terms', to: '/terms' },
    ],
  },
]

export default function Footer() {
  const backdrop = localImage('annapurna-base-camp')
  return (
    <footer className="no-print relative mt-12 overflow-hidden bg-ink-950 text-ink-200">
      {/* real Himalaya backdrop, darkened so text stays crisp */}
      <div aria-hidden className="absolute inset-0">
        {backdrop && (
          <Picture
            src={backdrop}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover object-center opacity-[0.28]"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-ink-950/70 via-ink-950/50 to-ink-950/70" />
        {/* warm terracotta wash top-left so it ties into the brand */}
        <div className="absolute -left-20 -top-16 h-72 w-72 rounded-full bg-brand-500/20 blur-3xl" />
      </div>

      {/* ── links ── */}
      <div className="relative z-10 container-px grid grid-cols-2 gap-x-4 gap-y-7 py-8 sm:grid-cols-3 sm:py-12 lg:grid-cols-5">
        {/* friendly trek buddy, standing at the far-right edge of the footer */}
        <div className="pointer-events-none absolute bottom-0 right-0 z-0 hidden select-none lg:block lg:w-[12%]">
          <div className="relative">
            <Picture
              src="/images/mascot.png"
              alt=""
              loading="lazy"
              className="relative z-10 h-44 w-full object-contain object-bottom opacity-95 lg:h-56"
            />
            {/* contact shadow so the feet read as grounded */}
            <span className="absolute inset-x-0 bottom-0 z-0 mx-auto h-3.5 w-24 rounded-[50%] bg-black/45 blur-md" />
          </div>
        </div>
        <div className="relative z-10 col-span-full lg:col-span-2">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <LogoMark size={38} />
            <span className="flex items-end text-[19px] font-extrabold tracking-tight text-white">
              Nepal<span className="text-brand-400">Buddy</span>
            </span>
            <img
              src="/images/nepal-flag.svg"
              alt="Flag of Nepal"
              className="ml-1.5 h-8 w-auto drop-shadow"
            />
          </Link>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-ink-200">
            Your Nepal trip, guided from landing to leaving. An independent travel guide — not a
            booking platform, no commissions, no paid rankings.
          </p>
          <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-ink-300">
            <Mountain size={13} className="text-brand-400" /> Made with care for the Himalaya
          </p>
          <Link to="/auth/register?type=business" className="mt-3 inline-flex items-center gap-2 py-2 text-sm font-semibold text-brand-300 hover:text-brand-200">
            <Store size={16} /> List your business
          </Link>
        </div>

        {COLS.map((col) => (
          <div key={col.title} className="relative z-10">
            <h4 className="text-xs font-bold uppercase tracking-[0.12em] text-white">{col.title}</h4>
            <ul className="mt-2">
              {col.links.map((l) => (
                <li key={l.label}>
                  <Link to={l.to} className="inline-block py-2 text-sm text-ink-200 transition hover:text-white hover:underline">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* ── bottom bar ── */}
      <div className="relative z-10 border-t border-white/10 bg-ink-950/40 backdrop-blur-sm">
        <div className="container-px flex flex-col items-center justify-between gap-3 pb-24 pt-6 text-center text-xs leading-relaxed text-ink-300 sm:flex-row sm:text-left lg:pb-6">
          <p className="shrink-0">© {new Date().getFullYear()} NepalBuddy · Independent travel guide for Nepal</p>
          <p className="sm:text-right">
            Check tickets, permits and fees before you travel ·{' '}
            <Link to="/accessibility" className="underline hover:text-white">Accessibility</Link>
          </p>
        </div>
      </div>
    </footer>
  )
}
