import { Link } from 'react-router-dom'
import { Mail, Mountain } from 'lucide-react'
import { LogoMark } from '@/components/Logo'
import { localImage } from '@/lib/images'

/* Four-column footer IA. Every link resolves to a real route — sections whose
   dedicated pages arrive in a later phase point at the nearest existing page
   (e.g. Transportation → /arrival, Travel essentials → /permits). */
const COLS = [
  {
    title: 'Explore',
    links: [
      { label: 'Journeys', to: '/journeys' },
      { label: 'All places', to: '/explore' },
      { label: 'Places on the map', to: '/explore?view=map' },
      { label: 'Experiences', to: '/activities' },
      { label: 'Stays', to: '/hotels' },
      { label: 'Culture & customs', to: '/culture' },
      { label: 'What’s on', to: '/events' },
    ],
  },
  {
    title: 'Plan',
    links: [
      { label: 'Plan my trip', to: '/plan' },
      { label: 'Trip readiness', to: '/readiness' },
      { label: 'Trek agencies', to: '/agencies' },
      { label: 'Transportation', to: '/arrival' },
      { label: 'Travel essentials', to: '/permits' },
      { label: 'What things cost', to: '/prices' },
      { label: 'Travel safety', to: '/permits#safety' },
      { label: 'Avoid scams', to: '/travel-smart' },
    ],
  },
  {
    title: 'NepalBuddy',
    links: [
      { label: 'About us', to: '/about' },
      { label: 'Our mission', to: '/about#mission' },
      { label: 'Responsible tourism', to: '/about#responsible' },
      { label: 'Contact', to: '/about#contact' },
      { label: 'List your business', to: '/about#list-business' },
      { label: 'Report incorrect info', to: '/about#report' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Privacy policy', to: '/privacy' },
      { label: 'Terms of use', to: '/terms' },
      { label: 'Data & sources', to: '/data-sources' },
      { label: 'Accessibility', to: '/accessibility' },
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
          <img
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
      <div className="relative z-10 container-px grid grid-cols-2 gap-x-4 gap-y-7 py-8 sm:grid-cols-3 sm:py-12 lg:grid-cols-7">
        {/* friendly trek buddy, standing at the far-right edge of the footer */}
        <div className="pointer-events-none absolute bottom-0 right-0 z-0 w-1/3 select-none sm:hidden lg:block lg:w-[12%]">
          <div className="relative">
            <img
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
              Nepal<span className="text-brand-500">Buddy</span>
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
          <a href="mailto:team@codyza.com" className="mt-3 inline-flex items-center gap-2 py-2 text-sm font-semibold text-brand-300 hover:text-brand-200">
            <Mail size={16} /> Listing enquiries
          </a>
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
            Please check the latest ticket, permit and entry-fee details before you travel.
          </p>
        </div>
      </div>
    </footer>
  )
}
