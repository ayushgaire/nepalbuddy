import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Search, MapPin, X, ArrowRight, Navigation, Calendar, Mountain,
  Clock, Wallet, Heart, Compass,
} from 'lucide-react'
import { mapped, nearby, getDestination } from '@/data/destinations'
import { activities } from '@/data/activities'
import type { Category, Destination } from '@/data/types'
import { useWishlist } from '@/context/WishlistContext'
import SmartImage from '@/components/SmartImage'
import NepalMap from '@/components/map/NepalMap'

// Category → short label + accent used on chips/dots.
const CATS: { key: Category | 'All'; label: string }[] = [
  { key: 'All', label: 'Everything' },
  { key: 'Treks', label: 'Treks' },
  { key: 'Religious Sites', label: 'Temples' },
  { key: 'Heritage & Cities', label: 'Cities' },
  { key: 'Wildlife & Safari', label: 'Wildlife' },
  { key: 'Lakes', label: 'Lakes' },
  { key: 'Adventure', label: 'Adventure' },
  { key: 'Viewpoints', label: 'Views' },
]

// Suggested starting points when nothing is picked yet — real, popular places.
const STARTERS = [
  'pokhara', 'everest-base-camp', 'chitwan-national-park',
  'kathmandu-durbar-square', 'annapurna-base-camp', 'lumbini',
]

function tokens(s: string) {
  return s.toLowerCase().split(/[\s/,–-]+/).filter((w) => w.length > 3)
}

/** Activities whose locations genuinely overlap a destination's name/region. */
function thingsToDo(dest: Destination) {
  const keys = new Set([
    ...tokens(dest.region),
    ...tokens(dest.shortName ?? dest.name),
  ])
  return activities
    .filter((a) => {
      const loc = a.locations.join(' ').toLowerCase()
      return [...keys].some((k) => loc.includes(k))
    })
    .slice(0, 4)
}

export default function Explorer() {
  const [cat, setCat] = useState<Category | 'All'>('All')
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null)
  const [query, setQuery] = useState('')

  const selected = selectedSlug ? getDestination(selectedSlug) ?? null : null

  // Markers follow the active filter, but the selected pin is always shown.
  const filtered = useMemo(
    () => (cat === 'All' ? mapped : mapped.filter((d) => d.category === cat)),
    [cat],
  )
  const markerPlaces = useMemo(() => {
    if (selected && !filtered.some((d) => d.slug === selected.slug)) {
      return [...filtered, selected]
    }
    return filtered
  }, [filtered, selected])

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []
    return mapped
      .filter(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          d.region.toLowerCase().includes(q),
      )
      .slice(0, 6)
  }, [query])

  const near = selected ? nearby(selected.slug, 5) : []
  const todo = selected ? thingsToDo(selected) : []

  function pick(slug: string) {
    setSelectedSlug(slug)
    setQuery('')
  }

  return (
    <section className="bg-[#f6f4ef] py-14 sm:py-20" id="explore-map">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* heading */}
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 inline-flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.18em] text-[#C85A2E]">
              <Navigation size={13} /> Live map
            </p>
            <h2
              className="max-w-xl text-3xl font-extrabold leading-[1.05] text-[#16213b] sm:text-4xl"
              style={{ fontFamily: 'Clash Display, Plus Jakarta Sans, sans-serif' }}
            >
              Where do you want to go?
            </h2>
            <p className="mt-2 max-w-md text-[15px] text-[#55607a]">
              Tap any point in Nepal. We'll show what's nearby, what to do, and what
              you'll need — on one map.
            </p>
          </div>
          <div className="hidden text-right sm:block">
            <p className="text-3xl font-extrabold text-[#16213b]">{mapped.length}</p>
            <p className="text-[12px] font-semibold uppercase tracking-wide text-[#55607a]">
              places mapped
            </p>
          </div>
        </div>

        {/* filters */}
        <div className="no-scrollbar mb-5 flex gap-2 overflow-x-auto pb-1">
          {CATS.map((c) => {
            const active = cat === c.key
            return (
              <button
                key={c.key}
                onClick={() => setCat(c.key)}
                className={`shrink-0 rounded-full border px-4 py-2 text-[13px] font-semibold transition ${
                  active
                    ? 'border-transparent bg-[#C85A2E] text-white shadow-sm'
                    : 'border-[#e4e6ec] bg-white text-[#16213b] hover:border-[#16213b]/30'
                }`}
              >
                {c.label}
              </button>
            )
          })}
        </div>

        {/* map + panel */}
        <div className="grid gap-4 lg:grid-cols-5">
          {/* MAP */}
          <div className="relative lg:col-span-3">
            <div className="relative h-[380px] overflow-hidden rounded-3xl border border-[#e4e6ec] shadow-sm sm:h-[480px] lg:h-[620px]">
              <NepalMap
                places={markerPlaces}
                selectedSlug={selectedSlug}
                onSelect={pick}
                className="h-full w-full"
              />

              {/* search overlay */}
              <div className="absolute left-3 top-3 z-[500] w-[min(320px,calc(100%-1.5rem))]">
                <div className="flex items-center gap-2 rounded-2xl bg-white/95 px-3 py-2.5 shadow-md ring-1 ring-black/5 backdrop-blur">
                  <Search size={17} className="text-[#55607a]" />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search a place in Nepal…"
                    className="w-full bg-transparent text-[14px] text-[#16213b] outline-none placeholder:text-[#9aa3b8]"
                  />
                  {query && (
                    <button onClick={() => setQuery('')} aria-label="Clear">
                      <X size={16} className="text-[#9aa3b8]" />
                    </button>
                  )}
                </div>
                {matches.length > 0 && (
                  <div className="mt-2 overflow-hidden rounded-2xl bg-white shadow-lg ring-1 ring-black/5">
                    {matches.map((m) => (
                      <button
                        key={m.slug}
                        onClick={() => pick(m.slug)}
                        className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-[14px] hover:bg-[#f6f4ef]"
                      >
                        <MapPin size={14} className="shrink-0 text-[#C85A2E]" />
                        <span className="truncate font-semibold text-[#16213b]">
                          {m.shortName ?? m.name}
                        </span>
                        <span className="ml-auto shrink-0 text-[12px] text-[#9aa3b8]">
                          {m.region}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* PANEL */}
          <div className="lg:col-span-2">
            <div className="h-full rounded-3xl border border-[#e4e6ec] bg-white p-5 shadow-sm sm:p-6">
              {selected ? (
                <SelectedView
                  dest={selected}
                  near={near}
                  todo={todo}
                  onPick={pick}
                  onClear={() => setSelectedSlug(null)}
                />
              ) : (
                <EmptyView onPick={pick} />
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ─────────────── Empty state: pick a starting point ─────────────── */
function EmptyView({ onPick }: { onPick: (slug: string) => void }) {
  return (
    <div>
      <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#C85A2E]/10 text-[#C85A2E]">
        <Compass size={22} />
      </span>
      <h3 className="mt-4 text-xl font-bold text-[#16213b]">Start anywhere</h3>
      <p className="mt-1.5 text-[14px] leading-relaxed text-[#55607a]">
        Pick a point on the map, or tap a favourite below. We'll build the rest around it.
      </p>

      <p className="mt-6 text-[12px] font-bold uppercase tracking-wider text-[#55607a]">
        Popular starting points
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {STARTERS.map((s) => {
          const d = getDestination(s)
          if (!d) return null
          return (
            <button
              key={s}
              onClick={() => onPick(s)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#e4e6ec] bg-[#f6f4ef] px-3.5 py-2 text-[13px] font-semibold text-[#16213b] transition hover:border-[#C85A2E]/40 hover:text-[#C85A2E]"
            >
              <MapPin size={13} /> {d.shortName ?? d.name}
            </button>
          )
        })}
      </div>

    </div>
  )
}

/* ─────────────── Selected place: facts, nearby, things to do ─────────────── */
function SelectedView({
  dest,
  near,
  todo,
  onPick,
  onClear,
}: {
  dest: Destination
  near: Array<Destination & { km: number }>
  todo: ReturnType<typeof activities.filter>
  onPick: (slug: string) => void
  onClear: () => void
}) {
  const { isSaved, toggle } = useWishlist()
  const saved = isSaved(dest.slug)

  const facts = [
    dest.bestSeason && { icon: Calendar, label: dest.bestSeason },
    dest.difficulty && { icon: Mountain, label: dest.difficulty },
    dest.durationDays && { icon: Clock, label: dest.durationDays },
    dest.costPerDayMin && {
      icon: Wallet,
      label: `$${dest.costPerDayMin}${dest.costPerDayMax ? `–${dest.costPerDayMax}` : ''}/day`,
    },
  ].filter(Boolean) as { icon: typeof Calendar; label: string }[]

  return (
    <div className="flex h-full flex-col">
      {/* header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[12px] font-bold uppercase tracking-wider text-[#C85A2E]">
            {dest.category}
          </p>
          <h3 className="mt-0.5 text-xl font-extrabold leading-tight text-[#16213b]">
            {dest.shortName ?? dest.name}
          </h3>
          <p className="mt-0.5 flex items-center gap-1 text-[13px] text-[#55607a]">
            <MapPin size={13} /> {dest.region}
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => toggle(dest.slug)}
            aria-label={saved ? 'Saved' : 'Save'}
            className={`grid h-9 w-9 place-items-center rounded-full border transition ${
              saved
                ? 'border-[#C85A2E] bg-[#C85A2E] text-white'
                : 'border-[#e4e6ec] text-[#55607a] hover:border-[#C85A2E]/50'
            }`}
          >
            <Heart size={16} className={saved ? 'fill-white' : ''} />
          </button>
          <button
            onClick={onClear}
            aria-label="Close"
            className="grid h-9 w-9 place-items-center rounded-full border border-[#e4e6ec] text-[#55607a] hover:border-[#16213b]/30"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {/* fact chips */}
      {facts.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {facts.map((f, i) => (
            <span
              key={i}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#f6f4ef] px-3 py-1.5 text-[12px] font-semibold text-[#16213b]"
            >
              <f.icon size={12} className="text-[#55607a]" /> {f.label}
            </span>
          ))}
        </div>
      )}

      <p className="mt-3 text-[13.5px] leading-relaxed text-[#55607a] line-clamp-3">
        {dest.summary}
      </p>

      {/* nearby */}
      {near.length > 0 && (
        <div className="mt-5">
          <p className="mb-2 text-[12px] font-bold uppercase tracking-wider text-[#55607a]">
            Nearby — within reach
          </p>
          <div className="space-y-1.5">
            {near.map((n) => (
              <button
                key={n.slug}
                onClick={() => onPick(n.slug)}
                className="group flex w-full items-center gap-3 rounded-xl border border-transparent px-2 py-1.5 text-left transition hover:border-[#e4e6ec] hover:bg-[#f6f4ef]"
              >
                <SmartImage
                  src={n.image}
                  alt={n.name}
                  className="h-10 w-10 shrink-0 overflow-hidden rounded-lg"
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13.5px] font-semibold text-[#16213b]">
                    {n.shortName ?? n.name}
                  </span>
                  <span className="block truncate text-[12px] text-[#9aa3b8]">
                    {n.category}
                  </span>
                </span>
                <span className="shrink-0 text-right">
                  <span className="block text-[13px] font-bold text-[#C85A2E]">
                    {Math.round(n.km)} km
                  </span>
                  <span className="text-[11px] text-[#9aa3b8]">away</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* things to do */}
      {todo.length > 0 && (
        <div className="mt-5">
          <p className="mb-2 text-[12px] font-bold uppercase tracking-wider text-[#55607a]">
            Things to do around here
          </p>
          <div className="flex flex-wrap gap-1.5">
            {todo.map((a) => (
              <Link
                key={a.slug}
                to="/activities"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#e4e6ec] px-3 py-1.5 text-[12.5px] font-semibold text-[#16213b] transition hover:border-[#C85A2E]/40 hover:text-[#C85A2E]"
              >
                {a.name}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* CTAs */}
      <div className="mt-6 flex gap-2 pt-1">
        <Link
          to={`/destinations/${dest.slug}`}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#16213b] px-4 py-2.5 text-[14px] font-semibold text-white transition hover:bg-[#003893]"
        >
          Full guide <ArrowRight size={15} />
        </Link>
        <Link
          to="/plan"
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[#C85A2E] px-4 py-2.5 text-[14px] font-semibold text-[#C85A2E] transition hover:bg-[#C85A2E] hover:text-white"
        >
          Build a trip
        </Link>
      </div>
    </div>
  )
}
