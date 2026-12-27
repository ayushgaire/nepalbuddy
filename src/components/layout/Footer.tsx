import { Link } from 'react-router-dom'
import { ChevronUp, Store } from 'lucide-react'
import { LogoMark } from '@/components/Logo'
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
      { label: 'Data sources', to: '/data-sources' },
    ],
  },
]

export default function Footer() {
  return (
    <footer className="no-print relative mt-12 overflow-hidden bg-ink-950 text-ink-200">
      <div className="container-px grid grid-cols-2 gap-x-5 gap-y-8 py-12 lg:grid-cols-[2fr_1fr_1fr_auto] lg:py-16">
        <div className="relative z-10 col-span-full lg:col-span-1">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <LogoMark size={38} />
            <span className="flex items-end text-[19px] font-extrabold tracking-tight text-white">
              NepalBuddy
            </span>
            <img src="/images/nepal-flag.svg" alt="Flag of Nepal" className="ml-1.5 h-8 w-auto drop-shadow" />
          </Link>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-ink-200">
            NepalBuddy is an independent travel guide. We take no commissions or payments for rankings.
          </p>
          <Link
            to="/auth/register?type=business"
            className="mt-3 inline-flex items-center gap-2 py-2 text-sm font-semibold text-brand-300 hover:text-brand-200"
          >
            <Store size={16} /> List your business
          </Link>
        </div>

        {COLS.map((col) => (
          <div key={col.title} className="relative z-10">
            <h4 className="text-xs font-bold uppercase tracking-[0.12em] text-white">{col.title}</h4>
            <ul className="mt-2">
              {col.links.map((l) => (
                <li key={l.label}>
                  <Link
                    to={l.to}
                    className="inline-block py-2 text-sm text-ink-200 transition hover:text-white hover:underline"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <button
          aria-label="Back to top"
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/40 text-white hover:bg-white/10"
          onClick={() => window.scrollTo({ top: 0 })}
        >
          <ChevronUp size={20} />
        </button>
      </div>

      {/* ── bottom bar ── */}
      <div className="relative z-10 border-t border-white/10 bg-ink-950/40 backdrop-blur-sm">
        <div className="container-px flex flex-col items-center justify-between gap-3 py-6 text-center text-xs leading-relaxed text-ink-200 sm:flex-row sm:text-left">
          <p className="shrink-0">
            © {new Date().getFullYear()} NepalBuddy · Independent travel guide for Nepal
          </p>
          <p className="sm:text-right">
            Check tickets, permits and fees before you travel ·{' '}
            <Link to="/accessibility" className="underline hover:text-white">
              Accessibility
            </Link>
          </p>
        </div>
      </div>
    </footer>
  )
}
