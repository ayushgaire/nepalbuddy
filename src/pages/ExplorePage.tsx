import { useEffect, useMemo, useState } from 'react'
import { usePaged } from '@/lib/usePaged'
import ShowMore from '@/components/ShowMore'
import { Link, useSearchParams, useNavigate } from 'react-router-dom'
import { LayoutGrid, List, Map as MapIcon, X, MapPin, Clock, Mountain, Check, LocateFixed, SlidersHorizontal } from 'lucide-react'
import { destinations, distanceKm } from '@/data/destinations'
import type { Category, Difficulty } from '@/data/types'
import { cn } from '@/lib/utils'
import { categoryGradient } from '@/lib/images'
import DestinationCard from '@/components/DestinationCard'
import SmartImage from '@/components/SmartImage'
import WishlistButton from '@/components/WishlistButton'
import NepalMap, { categoryColor } from '@/components/map/NepalMap'
import Seo from '@/components/Seo'
import { ROUTE_META } from '@/lib/routeMeta'
import {
  inDuration, inRegion, inDifficulty,
  asDurKey, asDiffKey, asRegionKey,
  durLabel, diffLabel, regionLabel, DUR_OPTIONS, REGION_OPTIONS,
} from '@/lib/trekFilters'
import { EXPLORE_THEMES, asExploreTheme, inTheme } from '@/lib/exploreThemes'

const CATEGORIES: Category[] = [
  'Treks',
  'Day Hikes',
  'Religious Sites',
  'Heritage & Cities',
  'Wildlife & Safari',
  'Lakes',
  'Viewpoints',
  'Waterfalls',
  'Caves',
  'Adventure',
]
const DIFFICULTIES: Difficulty[] = ['Easy', 'Moderate', 'Challenging', 'Difficult', 'Extreme']

const altitudeNum = (s?: string) => (s ? parseInt(s.replace(/[^\d]/g, ''), 10) || 0 : 0)
const durationNum = (s?: string) => (s ? parseInt(s.replace(/[^\d]/g, ''), 10) || 0 : 999)

export default function ExplorePage() {
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  // Search query lives in the URL so hero searches deep-link here and Back
  // restores the same results. A local mirror keeps typing snappy.
  const [query, setQuery] = useState(params.get('q') ?? '')
  useEffect(() => setQuery(params.get('q') ?? ''), [params])
  const writeQuery = (v: string) => {
    setQuery(v)
    const next = new URLSearchParams(params)
    if (v) next.set('q', v)
    else next.delete('q')
    setParams(next, { replace: true })
  }
  const [sort, setSort] = useState<'featured' | 'name' | 'duration' | 'altitude'>('featured')
  const view = params.get('view') === 'map' ? 'map' : params.get('view') === 'list' ? 'list' : 'grid'
  function setView(nextView: 'grid' | 'list' | 'map') {
    const next = new URLSearchParams(params)
    if (nextView === 'grid') next.delete('view')
    else next.set('view', nextView)
    setParams(next, { replace: true })
  }
  const [difficulty, setDifficulty] = useState<Difficulty | null>(null)
  const [hiddenCats, setHiddenCats] = useState<Set<Category>>(new Set())

  const category = (params.get('cat') as Category | null) ?? null
  const setCategory = (c: Category | null) => {
    const next = new URLSearchParams(params)
    if (c) next.set('cat', c)
    else next.delete('cat')
    setParams(next, { replace: true })
  }

  // Trek filters carried over from the home "Find your trek" section via the URL.
  // Applied with the same predicates as the home preview, so the "View all N treks"
  // count there matches the number of results here.
  const carriedDur = asDurKey(params.get('dur'))
  const carriedRegion = asRegionKey(params.get('region'))
  const carriedDiff = asDiffKey(params.get('diff'))
  // "Hidden gems" entry from the home strip (?gem=1) → lesser-known places only.
  const gemOnly = params.get('gem') === '1'
  // Nature or Culture, from the main menu and the home page (?theme=).
  const theme = asExploreTheme(params.get('theme'))
  const hasCarried = Boolean(carriedDur || carriedRegion || carriedDiff || gemOnly)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const activeFilters = [category, theme, difficulty, carriedDur, carriedRegion, carriedDiff, gemOnly].filter(Boolean).length

  // "Search nearby": coordinates are stashed in sessionStorage (never the URL) by
  // the hero search; here we read them to sort by real distance, nearest first.
  const nearPoint = useMemo<[number, number] | null>(() => {
    if (params.get('near') !== 'me') return null
    try {
      const raw = sessionStorage.getItem('nb:near')
      if (!raw) return null
      const [la, ln] = raw.split(',').map(Number)
      if (Number.isFinite(la) && Number.isFinite(ln)) return [la, ln]
    } catch {
      /* storage unavailable */
    }
    return null
  }, [params])

  const writeFilter = (key: string, value?: string) => {
    const next = new URLSearchParams(params)
    if (value && value !== 'any') next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }
  const clearParam = (key: string) => writeFilter(key)
  const clearAll = () => {
    const next = new URLSearchParams(params)
    next.delete('dur')
    next.delete('region')
    next.delete('diff')
    next.delete('gem')
    next.delete('cat')
    next.delete('theme')
    setParams(next, { replace: true })
    setDifficulty(null)
  }
  // The sidebar difficulty and a carried "diff" both constrain difficulty, so a
  // sidebar choice clears the carried one to avoid two conflicting constraints.
  const chooseDifficulty = (d: Difficulty | null) => {
    setDifficulty(d)
    if (carriedDiff) clearParam('diff')
  }

  const results = useMemo(() => {
    let list = destinations.filter((d) => {
      if (category && d.category !== category) return false
      if (theme && !inTheme(d.category, theme)) return false
      if (difficulty && d.difficulty !== difficulty) return false
      if (carriedDur && !inDuration(d, carriedDur)) return false
      if (carriedRegion && !inRegion(d, carriedRegion)) return false
      if (carriedDiff && !inDifficulty(d, carriedDiff)) return false
      if (gemOnly && !d.gem) return false
      if (query) {
        const q = query.toLowerCase()
        const hay = `${d.name} ${d.region} ${d.category} ${d.summary} ${d.difficulty ?? ''}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
    if (nearPoint) {
      // Nearest first; places without coordinates fall to the end.
      const dist = (d: (typeof list)[number]) =>
        d.lat != null && d.lng != null ? distanceKm(nearPoint, [d.lat, d.lng]) : Infinity
      list = [...list].sort((a, b) => dist(a) - dist(b))
    } else {
      list = [...list].sort((a, b) => {
        switch (sort) {
          case 'name':
            return a.name.localeCompare(b.name)
          case 'duration':
            return durationNum(a.durationDays) - durationNum(b.durationDays)
          case 'altitude':
            return altitudeNum(b.maxAltitude) - altitudeNum(a.maxAltitude)
          default:
            return Number(b.featured ?? false) - Number(a.featured ?? false)
        }
      })
    }
    return list
  }, [category, theme, difficulty, query, sort, carriedDur, carriedRegion, carriedDiff, gemOnly, nearPoint])
  const page = usePaged(results, 24, JSON.stringify([category, theme, difficulty, query, sort, carriedDur, carriedRegion, carriedDiff, gemOnly, nearPoint]))

  const mappedResults = useMemo(
    () => results.filter((d) => d.lat != null && d.lng != null),
    [results],
  )
  const presentCats = useMemo(
    () => CATEGORIES.filter((c) => mappedResults.some((d) => d.category === c)),
    [mappedResults],
  )
  const visiblePins = useMemo(
    () => mappedResults.filter((d) => !hiddenCats.has(d.category)),
    [mappedResults, hiddenCats],
  )
  const allHidden = presentCats.length > 0 && presentCats.every((c) => hiddenCats.has(c))
  const toggleCat = (c: Category) =>
    setHiddenCats((prev) => {
      const n = new Set(prev)
      if (n.has(c)) n.delete(c)
      else n.add(c)
      return n
    })

  return (
    <div className="pt-16">
      <Seo {...ROUTE_META['/explore']} />
      {/* Header */}
      <div className="relative overflow-hidden border-b border-line bg-white">
        <div className="nb-contour pointer-events-none absolute inset-0" aria-hidden />
        <div className="container-px relative py-12 sm:py-14">
          <p className="eyebrow-luxe mb-3">Destinations</p>
          <h1 className="h-luxe text-[32px] leading-tight text-ink-900 sm:text-[42px]">Places in Nepal</h1>
          <p className="mt-3 text-[15px] leading-relaxed text-muted">
            {destinations.length} places, each on the map with its permits, weather and how to get there.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <input
              value={query}
              onChange={(e) => writeQuery(e.target.value)}
              placeholder="Search this list — name, region, “easy trek”, “sunrise”…"
              aria-label="Filter destinations"
              className="h-11 w-full min-w-0 basis-full rounded-full border border-ink-900/10 bg-canvas px-5 text-sm sm:w-auto sm:flex-1 sm:basis-0 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            />
            <select
              value={nearPoint ? 'featured' : sort}
              onChange={(e) => setSort(e.target.value as typeof sort)}
              disabled={!!nearPoint}
              aria-label="Sort"
              title={nearPoint ? 'Sorted by distance — clear “Nearest to you” to change' : undefined}
              className="h-11 rounded-full border border-ink-900/10 bg-white px-4 text-sm font-medium focus:border-brand-400 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
            >
              <option value="featured">Featured first</option>
              <option value="name">Name A–Z</option>
              <option value="duration">Shortest first</option>
              <option value="altitude">Highest first</option>
            </select>
            <div className="flex h-11 items-center rounded-full border border-ink-900/10 bg-white p-1">
              <button
                onClick={() => setView('grid')}
                className={cn('grid h-9 w-9 place-items-center rounded-full', view === 'grid' ? 'bg-ink-900 text-white' : 'text-ink-500')}
                aria-label="Grid view"
                aria-pressed={view === 'grid'}
              >
                <LayoutGrid size={16} />
              </button>
              <button
                onClick={() => setView('list')}
                className={cn('grid h-9 w-9 place-items-center rounded-full', view === 'list' ? 'bg-ink-900 text-white' : 'text-ink-500')}
                aria-label="List view"
                aria-pressed={view === 'list'}
              >
                <List size={16} />
              </button>
              <button
                onClick={() => setView('map')}
                className={cn('grid h-9 w-9 place-items-center rounded-full', view === 'map' ? 'bg-ink-900 text-white' : 'text-ink-500')}
                aria-label="Map view"
                aria-pressed={view === 'map'}
              >
                <MapIcon size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="container-px grid gap-8 py-10 lg:grid-cols-[260px_1fr]">
        {/* Sidebar. On phones the filters fold behind one button, so the
            results come first (as AllTrails and most travel apps do). */}
        <button
          type="button"
          onClick={() => setFiltersOpen((v) => !v)}
          aria-expanded={filtersOpen}
          aria-controls="place-filters"
          className="btn-outline justify-self-start lg:hidden"
        >
          <SlidersHorizontal size={15} aria-hidden /> {filtersOpen ? 'Hide filters' : 'Filters'}
          {activeFilters > 0 && <span className="rounded-full bg-ink-900 px-1.5 text-[11px] text-white">{activeFilters}</span>}
        </button>
        <aside id="place-filters" className={cn('lg:sticky lg:top-24 lg:block lg:self-start', !filtersOpen && 'hidden')}>
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider text-ink-500">Filters</h2>
            {(category || theme || difficulty || hasCarried) && (
              <button
                onClick={clearAll}
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600"
              >
                <X size={13} /> Clear
              </button>
            )}
          </div>

          <FilterGroup title="Category">
            <FilterChip active={!category} onClick={() => setCategory(null)}>
              All
            </FilterChip>
            {CATEGORIES.map((c) => (
              <FilterChip key={c} active={category === c} onClick={() => setCategory(category === c ? null : c)}>
                {c}
              </FilterChip>
            ))}
          </FilterGroup>

          {category === 'Treks' && (
            <>
              <FilterGroup title="Trek duration">
                {DUR_OPTIONS.map(({ key, label }) => (
                  <FilterChip key={key} active={(carriedDur ?? 'any') === key} onClick={() => writeFilter('dur', key)}>{label}</FilterChip>
                ))}
              </FilterGroup>
              <FilterGroup title="Trek region">
                {REGION_OPTIONS.map(({ key, label }) => (
                  <FilterChip key={key} active={(carriedRegion ?? 'any') === key} onClick={() => writeFilter('region', key)}>{label}</FilterChip>
                ))}
              </FilterGroup>
            </>
          )}

          <FilterGroup title="Difficulty">
            {DIFFICULTIES.map((dlev) => (
              <FilterChip
                key={dlev}
                active={difficulty === dlev}
                onClick={() => chooseDifficulty(difficulty === dlev ? null : dlev)}
              >
                {dlev}
              </FilterChip>
            ))}
          </FilterGroup>
        </aside>

        {/* Results */}
        <div>
          <p className="mb-3 text-sm text-ink-500">
            <span className="font-bold text-ink-900">{results.length}</span> {results.length === 1 ? "place" : "places"}
            {query.trim() && <> for “<span className="font-semibold text-ink-700">{query.trim()}</span>”</>}
          </p>

          {nearPoint && (
            <div className="mb-5 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-500/30 bg-brand-500/10 py-1 pl-3 pr-1 text-xs font-bold text-brand-700">
                <LocateFixed size={13} /> Nearest to you
                <button
                  type="button"
                  onClick={() => clearParam('near')}
                  aria-label="Clear nearest-to-you sort"
                  className="grid h-5 w-5 place-items-center rounded-full text-brand-600 hover:bg-brand-500/20"
                >
                  <X size={12} />
                </button>
              </span>
            </div>
          )}

          {(hasCarried || theme) && (
            <div className="mb-5 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-ink-400">Filtered:</span>
              {theme && <CarriedChip label={EXPLORE_THEMES[theme].label} onRemove={() => clearParam('theme')} />}
              {carriedDur && <CarriedChip label={durLabel(carriedDur)} onRemove={() => clearParam('dur')} />}
              {carriedRegion && (
                <CarriedChip label={regionLabel(carriedRegion)} onRemove={() => clearParam('region')} />
              )}
              {carriedDiff && <CarriedChip label={diffLabel(carriedDiff)} onRemove={() => clearParam('diff')} />}
            </div>
          )}

          {results.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-ink-900/15 p-10 text-center">
              <p className="text-[15px] font-semibold text-ink-900">
                {query.trim() ? <>Nothing matched “{query.trim()}”.</> : 'No destinations match those filters.'}
              </p>
              <p className="mt-1 text-sm text-ink-500">
                Edit your search above{category ? ', or clear the category.' : ', or clear a filter.'}
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {category && (
                  <button
                    onClick={() => setCategory(null)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-ink-900 px-4 py-2 text-[13px] font-bold text-white transition hover:bg-brand-600"
                  >
                    Clear category ({category})
                  </button>
                )}
                {query.trim() && (
                  <button
                    onClick={() => writeQuery('')}
                    className="inline-flex items-center gap-1.5 rounded-full border border-ink-900/15 bg-white px-4 py-2 text-[13px] font-bold text-ink-700 transition hover:border-ink-900/30"
                  >
                    Clear search
                  </button>
                )}
              </div>
            </div>
          ) : view === 'map' ? (
            <div>
              {/* Show on map — category toggles, above the map (doesn't cover the country) */}
              {presentCats.length > 0 && (
                <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-ink-900/[0.06] bg-white px-4 py-3 shadow-sm">
                  <span className="mr-1 text-[11px] font-bold uppercase tracking-wide text-ink-500">Show on map</span>
                  {presentCats.map((c) => {
                    const on = !hiddenCats.has(c)
                    const count = mappedResults.filter((d) => d.category === c).length
                    return (
                      <button
                        key={c}
                        onClick={() => toggleCat(c)}
                        className="flex items-center gap-1.5 text-[12px] font-medium"
                      >
                        <span
                          className={cn(
                            'grid h-4 w-4 shrink-0 place-items-center rounded border',
                            on ? 'border-transparent text-white' : 'border-ink-900/25 text-transparent',
                          )}
                          style={{ background: on ? categoryColor(c) : 'transparent' }}
                        >
                          <Check size={11} strokeWidth={3} />
                        </span>
                        <span className={on ? 'text-ink-700' : 'text-ink-400'}>{c}</span>
                        <span className="text-[11px] text-ink-400">{count}</span>
                      </button>
                    )
                  })}
                  <button
                    onClick={() => setHiddenCats(allHidden ? new Set() : new Set(presentCats))}
                    className="ml-auto text-[12px] font-semibold text-brand-600 hover:text-brand-700"
                  >
                    {allHidden ? 'Show all' : 'Clear all'}
                  </button>
                </div>
              )}
              <div className="relative h-[72vh] min-h-[460px] overflow-hidden rounded-2xl border border-ink-900/[0.06] shadow-card">
                <NepalMap
                  places={visiblePins}
                  selectedSlug={null}
                  onSelect={(s) => navigate(`/destinations/${s}`)}
                  colorByCategory
                  scrollZoom
                  showTooltip
                  className="h-full w-full"
                />
                <div className="pointer-events-none absolute bottom-3 left-3 z-[500] rounded-lg bg-white/90 px-2.5 py-1 text-[11px] font-medium text-ink-500 shadow">
                  Scroll or pinch to zoom · drag to pan · tap a pin to open
                </div>
              </div>
            </div>
          ) : view === 'grid' ? (
            <div>
              <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
                {page.visible.map((d) => (
                  <DestinationCard key={d.slug} dest={d} />
                ))}
              </div>
              <ShowMore left={page.left} onClick={page.more} noun="places" />
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {page.visible.map((d) => {
                return (
                  <Link
                    key={d.slug}
                    to={`/destinations/${d.slug}`}
                    className="group relative flex gap-4 overflow-hidden rounded-2xl border border-ink-900/[0.06] bg-white p-3 shadow-card transition hover:shadow-lift"
                  >
                    <SmartImage
                      src={d.image}
                      alt={d.name}
                      gradient={categoryGradient(d.category)}
                      className="h-28 w-36 shrink-0 rounded-xl"
                    />
                    <div className="min-w-0 flex-1 py-1">
                      <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-brand-600">
                        {d.category}
                      </div>
                      <h3 className="mt-1 text-[15px] font-bold text-ink-900 group-hover:text-brand-600">{d.name}</h3>
                      <p className="mt-1 line-clamp-1 text-[13px] text-ink-500">{d.summary}</p>
                      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-ink-500">
                        <span className="inline-flex items-center gap-1">
                          <MapPin size={12} /> {d.region}
                        </span>
                        {d.durationDays && (
                          <span className="inline-flex items-center gap-1">
                            <Clock size={12} /> {d.durationDays}
                          </span>
                        )}
                        {d.maxAltitude && (
                          <span className="inline-flex items-center gap-1">
                            <Mountain size={12} /> {d.maxAltitude}
                          </span>
                        )}
                      </div>
                    </div>
                    <WishlistButton slug={d.slug} className="absolute right-3 top-3 h-8 w-8" size={15} />
                  </Link>
                )
              })}
              <ShowMore left={page.left} onClick={page.more} noun="places" />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function CarriedChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-brand-500/30 bg-brand-500/10 py-1 pl-3 pr-1 text-xs font-bold text-brand-700">
      {label}
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${label} filter`}
        className="grid h-5 w-5 place-items-center rounded-full text-brand-600 hover:bg-brand-500/20"
      >
        <X size={12} />
      </button>
    </span>
  )
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mt-6">
      <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-ink-400">{title}</h3>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  )
}

function FilterChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'rounded-full border px-3 py-1.5 text-xs font-semibold transition',
        active
          ? 'border-brand-500 bg-brand-500 text-white'
          : 'border-ink-900/10 bg-white text-ink-600 hover:border-ink-900/25',
      )}
    >
      {children}
    </button>
  )
}
