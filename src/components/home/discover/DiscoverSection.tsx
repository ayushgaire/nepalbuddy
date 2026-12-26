import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { nepalToday } from '@/lib/travelDesk'
import { DISCOVER_FILTERS, asDiscoverFilter, discoverCards, type DiscoverFilter } from './cards'
import DiscoverCard from './DiscoverCard'

const textLink = 'inline-flex min-h-11 items-center text-sm font-bold text-hub-forest underline underline-offset-4'

export default function DiscoverSection() {
  const [params] = useSearchParams()
  const { hash } = useLocation()
  const navigate = useNavigate()
  const filter = asDiscoverFilter(params.get('discover'))
  const cards = discoverCards(filter, nepalToday())
  const { more } = DISCOVER_FILTERS.find((f) => f.id === filter) ?? DISCOVER_FILTERS[0]

  // The pick lives in the URL; keeping the hash stops a jump to the top.
  const pick = (id: DiscoverFilter) => {
    const next = new URLSearchParams(params)
    if (id === 'all') next.delete('discover')
    else next.set('discover', id)
    navigate({ search: next.toString(), hash }, { replace: true })
  }

  return (
    <section aria-labelledby="discover-title" className="container-px pt-12 lg:pt-14">
      <p className="text-[13px] font-bold uppercase tracking-[0.18em] text-brand-500">Explore Nepal</p>
      <h2 id="discover-title" className="mt-2 font-display text-[34px] font-medium leading-tight tracking-[-0.015em] text-hub-ink sm:text-[40px]">
        Discover your next stop
      </h2>
      <p className="mt-2 text-hub-muted">Nature, culture and local life, connected to your trip.</p>

      <div role="group" aria-label="Show" className="mt-4 flex flex-wrap gap-2">
        {DISCOVER_FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => pick(f.id)}
            aria-pressed={f.id === filter}
            className="min-h-11 rounded-full border border-hub-line bg-hub-surface px-4 text-sm font-bold text-hub-ink transition hover:border-hub-forest aria-pressed:border-hub-forest aria-pressed:bg-hub-forest aria-pressed:text-white"
          >
            {f.label}
          </button>
        ))}
      </div>

      {cards.length ? (
        <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((card) => (
            <li key={card.key}>
              <DiscoverCard card={card} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-5 rounded-2xl border border-hub-line bg-hub-surface p-6 text-hub-muted">
          Nothing is listed here right now.
        </p>
      )}
      <p className="mt-3 flex flex-wrap gap-x-6">
        <Link to={more.to} className={textLink}>
          {more.text}
        </Link>
        <Link to="/destinations/pokhara" className={textLink}>
          Open the Pokhara guide
        </Link>
      </p>
    </section>
  )
}
