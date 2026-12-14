import { Link } from 'react-router-dom'
import { Mail, ArrowRight, Mountain } from 'lucide-react'
import { LogoMark } from '@/components/Logo'
import { localImage } from '@/lib/images'

const COLS = [
  {
    title: 'Explore',
    links: [
      { label: 'All destinations', to: '/explore' },
      { label: 'Popular treks', to: '/explore?cat=Treks' },
      { label: 'Day hikes', to: '/explore?cat=Day%20Hikes' },
      { label: 'Temples', to: '/explore?cat=Religious%20Sites' },
      { label: 'Wildlife & safari', to: '/explore?cat=Wildlife%20%26%20Safari' },
    ],
  },
  {
    title: 'Plan',
    links: [
      { label: 'Trip planner', to: '/plan' },
      { label: 'Trek agencies', to: '/agencies' },
      { label: 'Hotels', to: '/hotels' },
      { label: 'Activities', to: '/activities' },
      { label: 'Saved destinations', to: '/saved' },
    ],
  },
  {
    title: 'Traveller info',
    links: [
      { label: 'Permits & costs', to: '/permits' },
      { label: 'Safety center', to: '/permits#safety' },
      { label: 'Best seasons', to: '/permits#seasons' },
      { label: 'Emergency contacts', to: '/permits#emergency' },
    ],
  },
]

/* Real, freely-licensed local photos — a quick taste of Nepal's living culture
   and its mountains. Each links into the matching part of Explore. */
const GLIMPSE = [
  { slug: 'swayambhunath', label: 'Swayambhunath', sub: 'The eyes of Kathmandu', to: '/explore?cat=Religious%20Sites' },
  { slug: 'pashupatinath-temple', label: 'Pashupatinath', sub: 'Sacred Shiva temple', to: '/explore?cat=Religious%20Sites' },
  { slug: 'bhaktapur-durbar-square', label: 'Bhaktapur', sub: 'Newari heritage city', to: '/explore?cat=Heritage%20%26%20Cities' },
  { slug: 'lumbini', label: 'Lumbini', sub: "Buddha's birthplace", to: '/explore?cat=Religious%20Sites' },
  { slug: 'everest', label: 'Everest', sub: 'Roof of the world', to: '/explore?cat=Treks' },
  { slug: 'phewa-lake', label: 'Pokhara', sub: 'Lakeside & Annapurnas', to: '/explore?cat=Lakes' },
]

export default function Footer() {
  const backdrop = localImage('annapurna-base-camp')
  return (
    <footer className="relative mt-12 overflow-hidden bg-ink-950 text-ink-200">
      {/* real Himalaya backdrop, darkened so text stays crisp */}
      <div aria-hidden className="absolute inset-0">
        {backdrop && (
          <img
            src={backdrop}
            alt=""
            className="h-full w-full object-cover object-center opacity-[0.28]"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-ink-950/70 via-ink-950/50 to-ink-950/70" />
        {/* warm terracotta wash top-left so it ties into the brand */}
        <div className="absolute -left-20 -top-16 h-72 w-72 rounded-full bg-brand-500/20 blur-3xl" />
      </div>

      {/* ── "A glimpse of Nepal" — real photo strip ── */}
      <div className="relative z-10 border-b border-white/10">
        <div className="container-px py-7 sm:py-10">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-brand-500" />
              <h3 className="text-sm font-bold uppercase tracking-[0.22em] text-white">
                A glimpse of Nepal
              </h3>
            </div>
            <Link
              to="/explore"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-300 transition hover:text-brand-200"
            >
              See all 106 places <ArrowRight size={15} />
            </Link>
          </div>

          <div className="-mx-1 grid auto-cols-[minmax(9rem,44%)] grid-flow-col snap-x gap-3 overflow-x-auto p-1 sm:grid-flow-row sm:grid-cols-3 lg:grid-cols-6">
            {GLIMPSE.map((g) => {
              const src = localImage(g.slug)
              return (
                <Link
                  key={g.slug}
                  to={g.to}
                  className="group relative aspect-[4/5] snap-start overflow-hidden rounded-2xl ring-1 ring-white/10 transition hover:ring-brand-400/60"
                >
                  {src && (
                    <img
                      src={src}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-110"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-2 sm:p-3">
                    <p className="text-[13px] font-bold leading-tight text-white">{g.label}</p>
                    <p className="mt-0.5 text-xs leading-tight text-white/90">{g.sub}</p>
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      </div>

      {/* ── links ── */}
      <div className="relative z-10 container-px grid grid-cols-2 gap-x-4 gap-y-7 py-8 sm:grid-cols-3 sm:py-12 lg:grid-cols-6">
        {/* friendly trek buddy, standing at the far-right edge of the footer */}
        <div className="pointer-events-none absolute bottom-0 right-0 z-0 w-1/3 select-none sm:hidden lg:block lg:w-1/6">
          <div className="relative">
            <img
              src="/images/mascot.png"
              alt="Your NepalBuddy trek companion"
              loading="lazy"
              className="relative z-10 h-44 w-full object-contain object-bottom opacity-95 lg:h-60"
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
            Your Nepal trip, guided from landing to leaving. Route intel, permits, budgets and safety —
            all in one place.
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
          <p className="shrink-0">
            © {new Date().getFullYear()} NepalBuddy ·{' '}
            <Link to="/privacy" className="underline underline-offset-2 transition hover:text-white">
              Privacy &amp; terms
            </Link>
          </p>
          <p className="sm:text-right">
            Please check the latest ticket, permit and entry-fee details before you travel.
          </p>
        </div>
      </div>
    </footer>
  )
}
