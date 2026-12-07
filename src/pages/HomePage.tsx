import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight, Map, FileText, HeartPulse, ClipboardList, Clock, TrendingUp,
  Gauge, Heart, SlidersHorizontal, Scale, X, CalendarCheck, ChevronDown, ChevronLeft, ChevronRight,
} from 'lucide-react'
import { destinations, getDestination } from '@/data/destinations'
import type { Destination } from '@/data/types'
import HeroCarousel from '@/components/home/HeroCarousel'
import topTreksArt from '@/assets/illustrations/top-treks-panorama.webp'
import valleyArt from '@/assets/illustrations/valley-landscape.webp'
import { photo } from '@/lib/images'
import { cn } from '@/lib/utils'
import { useWishlist } from '@/context/WishlistContext'
import Seo from '@/components/Seo'
import {
  DUR_OPTIONS, DIFF_OPTIONS, REGION_OPTIONS,
  inDuration, inDifficulty, inRegion, trekExploreHref,
  durLabel, diffLabel, regionLabel,
  type DurKey, type DiffKey, type RegionKey,
} from '@/lib/trekFilters'

const RED = '#C85A2E'
const BLUE = '#003893'

const ALL_TREKS = destinations.filter((d) => d.category === 'Treks')

export default function HomePage() {
  return (
    <div className="bg-[#f6f4ef] text-[#16213b]">
      <Seo path="/" />
      <HeroCarousel />
      <FindYourTrek />
      <TopTreks />
      <CompareTreks />
      <PlanYourTrip />
    </div>
  )
}

/* ───────────── Find your trek — live filter (à la AllTrails / Travelstride) ─────────────
   Desktop keeps the expanded three-row filter card and a 4-up grid. Below lg the
   section adapts: iPad shows 2–3 columns with the filters still visible; phones
   collapse the filters under one button (with removable chips) and turn the preview
   into a swipeable one-card-at-a-time row. All widths share one filter state and the
   trekFilters predicates, so "View all N treks" always matches Explore's result count. */

function FindYourTrek() {
  const [dur, setDur] = useState<DurKey>('any')
  const [diff, setDiff] = useState<DiffKey>('any')
  const [region, setRegion] = useState<RegionKey>('any')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const scrollerRef = useRef<HTMLUListElement>(null)

  const matches = useMemo(
    () => ALL_TREKS.filter((d) => inDuration(d, dur) && inDifficulty(d, diff) && inRegion(d, region)),
    [dur, diff, region],
  )

  const activeCount = (dur !== 'any' ? 1 : 0) + (diff !== 'any' ? 1 : 0) + (region !== 'any' ? 1 : 0)
  const resetAll = () => {
    setDur('any')
    setDiff('any')
    setRegion('any')
  }
  const exploreHref = trekExploreHref(dur, diff, region)

  const scrollByCard = (dir: 1 | -1) => {
    const el = scrollerRef.current
    if (!el) return
    const card = el.querySelector('li')
    const step = card ? card.getBoundingClientRect().width + 16 : el.clientWidth * 0.85
    el.scrollBy({ left: dir * step, behavior: 'smooth' })
  }

  const count = (
    <p className="text-[14px] font-semibold text-[#55607a]">
      <span className="text-[#16213b]">{matches.length}</span>{' '}
      {matches.length === 1 ? 'trek' : 'treks'} match
    </p>
  )

  return (
    <section className="pt-16 pb-6 sm:pt-20 sm:pb-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <p className="mb-2 inline-flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.18em] text-brand-500">
            <SlidersHorizontal size={13} /> Find your trek
          </p>
          <h2
            className="max-w-xl text-3xl font-extrabold leading-tight sm:text-4xl"
            style={{ fontFamily: 'Clash Display, Plus Jakarta Sans, sans-serif' }}
          >
            Match a route to your trip
          </h2>
          <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-[#55607a]">
            Pick how long you have, how hard you want it and where — we’ll show the routes that fit,
            with the real numbers.
          </p>
        </div>

        {/* Filters — desktop: expanded card (unchanged) */}
        <div className="hidden space-y-4 rounded-3xl border border-[#e4e6ec] bg-white p-5 sm:p-6 lg:block">
          <ChipRow label="Duration" options={DUR_OPTIONS} value={dur} onChange={setDur} />
          <ChipRow label="Difficulty" options={DIFF_OPTIONS} value={diff} onChange={setDiff} />
          <ChipRow label="Region" options={REGION_OPTIONS} value={region} onChange={setRegion} />
        </div>

        {/* Filters — phone: one "Filters" button + removable chips; iPad: compact, always shown */}
        <div className="lg:hidden">
          <button
            type="button"
            onClick={() => setFiltersOpen((o) => !o)}
            aria-expanded={filtersOpen}
            aria-controls="trek-filter-panel"
            className="flex w-full items-center justify-between rounded-2xl border border-[#e4e6ec] bg-white px-4 py-3 text-[14px] font-bold text-[#16213b] sm:hidden"
          >
            <span className="inline-flex items-center gap-2">
              <SlidersHorizontal size={16} /> Filters{activeCount > 0 ? ` · ${activeCount}` : ''}
            </span>
            <ChevronDown size={18} className={cn('transition-transform', filtersOpen && 'rotate-180')} />
          </button>

          <div
            id="trek-filter-panel"
            className={cn(
              'space-y-3 rounded-2xl border border-[#e4e6ec] bg-white p-4 sm:space-y-4 sm:p-5',
              filtersOpen ? 'mt-2' : 'hidden sm:block',
            )}
          >
            <ChipRow label="Duration" options={DUR_OPTIONS} value={dur} onChange={setDur} />
            <ChipRow label="Difficulty" options={DIFF_OPTIONS} value={diff} onChange={setDiff} />
            <ChipRow label="Region" options={REGION_OPTIONS} value={region} onChange={setRegion} />
          </div>

          {/* Applied filters as removable chips — phone only (iPad keeps the chip rows visible) */}
          {activeCount > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-2 sm:hidden">
              {dur !== 'any' && <AppliedChip label={durLabel(dur)} onRemove={() => setDur('any')} />}
              {diff !== 'any' && <AppliedChip label={diffLabel(diff)} onRemove={() => setDiff('any')} />}
              {region !== 'any' && <AppliedChip label={regionLabel(region)} onRemove={() => setRegion('any')} />}
              <button
                type="button"
                onClick={resetAll}
                className="text-[12px] font-bold text-brand-600 underline-offset-2 hover:underline"
              >
                Clear all
              </button>
            </div>
          )}
        </div>

        {/* Results header — desktop: count + "Open in Explore" (unchanged position) */}
        <div className="mt-6 hidden items-center justify-between lg:flex">
          {count}
          <Link
            to={exploreHref}
            className="inline-flex items-center gap-1.5 text-[14px] font-bold text-[#16213b] hover:text-brand-500"
          >
            Open in Explore <ArrowRight size={16} />
          </Link>
        </div>

        {/* Results header — phone + iPad: "View all N treks" above the preview */}
        <div className="mt-5 flex items-center justify-between gap-3 lg:hidden">
          {count}
          {matches.length > 0 && (
            <Link
              to={exploreHref}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#16213b] px-4 py-2 text-[13px] font-bold text-white transition hover:bg-brand-600"
            >
              View all {matches.length} {matches.length === 1 ? 'trek' : 'treks'} <ArrowRight size={15} />
            </Link>
          )}
        </div>

        {matches.length === 0 ? (
          <div className="mt-4 rounded-3xl border border-dashed border-[#d7d4cc] bg-white p-10 text-center">
            <p className="text-[15px] font-semibold text-[#16213b]">No treks match that combination.</p>
            <button
              type="button"
              onClick={resetAll}
              className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-brand-500 px-4 py-2 text-[13px] font-bold text-white transition hover:bg-brand-600"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="relative mt-4">
            {/* Swipe controls — phone only */}
            <div className="mb-3 flex justify-end gap-2 sm:hidden">
              <button
                type="button"
                onClick={() => scrollByCard(-1)}
                aria-label="Previous trek"
                className="grid h-10 w-10 place-items-center rounded-full border border-[#e4e6ec] bg-white text-[#16213b] transition hover:border-brand-500/40 active:scale-95"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                onClick={() => scrollByCard(1)}
                aria-label="Next trek"
                className="grid h-10 w-10 place-items-center rounded-full border border-[#e4e6ec] bg-white text-[#16213b] transition hover:border-brand-500/40 active:scale-95"
              >
                <ChevronRight size={18} />
              </button>
            </div>

            <ul
              ref={scrollerRef}
              className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-2 [-ms-overflow-style:none] [scrollbar-width:none] sm:grid sm:snap-none sm:grid-cols-2 sm:gap-5 sm:overflow-visible md:grid-cols-3 lg:grid-cols-4"
            >
              {matches.slice(0, 8).map((d) => (
                <li key={d.slug} className="w-[82%] shrink-0 snap-start sm:w-auto">
                  <TrekCard dest={d} />
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  )
}

function AppliedChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-brand-500/30 bg-brand-500/10 py-1 pl-3 pr-1 text-[12px] font-bold text-brand-700">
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

function ChipRow<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: { key: T; label: string }[]
  value: T
  onChange: (v: T) => void
}) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
      <span className="w-24 shrink-0 text-[12px] font-bold uppercase tracking-wide text-[#9aa3b8]">
        {label}
      </span>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const on = o.key === value
          return (
            <button
              key={o.key}
              onClick={() => onChange(o.key)}
              aria-pressed={on}
              className={
                on
                  ? 'rounded-full bg-brand-500 px-3.5 py-1.5 text-[13px] font-bold text-white'
                  : 'rounded-full border border-[#e4e6ec] bg-[#f6f4ef] px-3.5 py-1.5 text-[13px] font-semibold text-[#55607a] transition hover:border-brand-500/40 hover:text-[#16213b]'
              }
            >
              {o.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

/* ───────────────────── Top treks — real, curated routes ───────────────────── */
const TOP_TREK_SLUGS = [
  'everest-base-camp',
  'annapurna-base-camp',
  'annapurna-circuit',
  'manaslu-circuit',
  'langtang-valley',
  'ghorepani-poon-hill',
  'mardi-himal',
  'upper-mustang',
]

/**
 * Columns from the section's own measured width (not the viewport), so the grid is
 * right in iPad portrait, landscape and Split View. 0 = phone carousel; the desktop
 * four-column grid is preserved at full width.
 */
function colsForWidth(w: number): 0 | 2 | 3 | 4 {
  if (w < 560) return 0
  if (w < 864) return 2
  if (w < 1200) return 3 // iPad landscape (incl. 11" at 1194) stays 3-up; desktop goes 4-up
  return 4
}

function TopTreks() {
  const treks = TOP_TREK_SLUGS.map(getDestination).filter((d): d is Destination => Boolean(d))

  const wrapRef = useRef<HTMLDivElement>(null)
  const scrollerRef = useRef<HTMLUListElement>(null)
  const [cols, setCols] = useState<0 | 2 | 3 | 4>(4)
  const isCarousel = cols === 0

  // Measure the section's content width and pick a column count.
  useLayoutEffect(() => {
    const el = wrapRef.current
    if (!el) return
    const measure = () => setCols(colsForWidth(el.clientWidth))
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Carousel overflow + end state for the Previous/Next controls.
  const [overflow, setOverflow] = useState(false)
  const [atStart, setAtStart] = useState(true)
  const [atEnd, setAtEnd] = useState(false)
  const syncScroll = useCallback(() => {
    const el = scrollerRef.current
    if (!el) return
    const max = el.scrollWidth - el.clientWidth
    setOverflow(max > 1)
    setAtStart(el.scrollLeft <= 1)
    setAtEnd(el.scrollLeft >= max - 1)
  }, [])
  useEffect(() => {
    if (!isCarousel) return
    const el = scrollerRef.current
    if (!el) return
    syncScroll()
    el.addEventListener('scroll', syncScroll, { passive: true })
    window.addEventListener('resize', syncScroll)
    return () => {
      el.removeEventListener('scroll', syncScroll)
      window.removeEventListener('resize', syncScroll)
    }
  }, [isCarousel, syncScroll])

  const scrollByCard = (dir: 1 | -1) => {
    const el = scrollerRef.current
    if (!el) return
    const card = el.querySelector('li')
    const step = card ? card.getBoundingClientRect().width + 16 : el.clientWidth * 0.85
    el.scrollBy({ left: dir * step, behavior: 'smooth' })
  }

  const ctrl =
    'grid h-10 w-10 place-items-center rounded-full border border-[#e4e6ec] bg-white text-[#16213b] transition hover:border-brand-500/40 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-[#e4e6ec]'

  return (
    <section className="pb-16 sm:pb-20">
      {/* full-bleed Himalayan panorama, seated right below the trek cards above;
          its cream edges fade into the page, top and bottom. Desktop shows the
          whole illustration edge to edge; narrower screens crop to the stupa
          and pagodas on the centre-right. */}
      <img
        src={topTreksArt}
        alt=""
        aria-hidden
        loading="lazy"
        decoding="async"
        className="pointer-events-none mb-7 block h-36 w-full select-none object-cover object-[68%_50%] [-webkit-mask-image:linear-gradient(to_bottom,transparent,#000_16%,#000_84%,transparent)] [mask-image:linear-gradient(to_bottom,transparent,#000_16%,#000_84%,transparent)] sm:h-44 lg:mb-9 lg:h-auto lg:aspect-[2172/259]"
      />
      <div ref={wrapRef} className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-[12px] font-bold uppercase tracking-[0.18em] text-brand-500">
              Most-walked routes
            </p>
            <h2
              className="max-w-xl text-3xl font-extrabold leading-tight sm:text-4xl"
              style={{ fontFamily: 'Clash Display, Plus Jakarta Sans, sans-serif' }}
            >
              Top treks in Nepal
            </h2>
          </div>
          {/* Kept above the cards at every width, so the full catalogue is one tap away. */}
          <Link
            to="/explore?cat=Treks"
            className="inline-flex items-center gap-1.5 text-[14px] font-bold text-[#16213b] hover:text-brand-500"
          >
            Browse all treks <ArrowRight size={16} />
          </Link>
        </div>

        {isCarousel ? (
          <div>
            {overflow && (
              <div className="mb-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => scrollByCard(-1)}
                  disabled={atStart}
                  aria-label="Previous trek"
                  className={ctrl}
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  onClick={() => scrollByCard(1)}
                  disabled={atEnd}
                  aria-label="Next trek"
                  className={ctrl}
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            )}
            <ul
              ref={scrollerRef}
              className="flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain scroll-smooth pb-2 [-ms-overflow-style:none] [scrollbar-width:none]"
            >
              {treks.map((d) => (
                <li key={d.slug} className="w-[82%] shrink-0 snap-start">
                  <TrekCard dest={d} />
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <ul className="grid gap-5" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
            {treks.map((d) => (
              <li key={d.slug}>
                <TrekCard dest={d} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}

function money(d: Destination): string | null {
  if (d.costPerDayMin && d.costPerDayMax) return `$${d.costPerDayMin}–${d.costPerDayMax}`
  if (d.costPerDayMin) return `$${d.costPerDayMin}+`
  return null
}

function TrekCard({ dest }: { dest: Destination }) {
  const { isSaved, toggle } = useWishlist()
  const saved = isSaved(dest.slug)
  const cost = money(dest)
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-3xl border border-[#e4e6ec] bg-white transition hover:-translate-y-1 hover:shadow-lift">
      <Link
        to={`/destinations/${dest.slug}`}
        aria-label={`${dest.name} — view trek`}
        className="absolute inset-0 z-10"
      />
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={photo(dest.slug, 800, 600)}
          alt={dest.name}
          loading="lazy"
          className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
        {dest.difficulty && (
          <span className="absolute left-3 top-3 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-sm">
            {dest.difficulty}
          </span>
        )}
        <button
          onClick={() => toggle(dest.slug)}
          aria-label={saved ? `Remove ${dest.name} from saved` : `Save ${dest.name}`}
          aria-pressed={saved}
          className="absolute right-3 top-3 z-20 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-ink-900 shadow transition hover:bg-white"
        >
          <Heart size={16} className={saved ? 'fill-brand-500 text-brand-500' : ''} />
        </button>
        <div className="absolute inset-x-0 bottom-0 p-4">
          <h3 className="text-[17px] font-extrabold leading-tight text-white">
            {dest.shortName ?? dest.name}
          </h3>
          <p className="mt-0.5 text-[12.5px] font-medium text-white/80">{dest.region}</p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 px-4 py-3.5 text-[12.5px] font-semibold text-[#55607a]">
        {dest.durationDays && (
          <span className="inline-flex items-center gap-1.5">
            <Clock size={14} className="text-brand-500" /> {dest.durationDays}
          </span>
        )}
        {dest.maxAltitude && (
          <span className="inline-flex items-center gap-1.5">
            <TrendingUp size={14} className="text-brand-500" /> {dest.maxAltitude}
          </span>
        )}
        {cost && (
          <span className="inline-flex items-center gap-1.5">
            <Gauge size={14} className="text-brand-500" /> {cost}
            <span className="font-normal text-[#9aa3b8]">/day</span>
          </span>
        )}
      </div>
    </article>
  )
}

/* ───────────── Compare treks — side-by-side (à la Highland Expeditions) ───────────── */
const COMPARE_POOL = [
  'everest-base-camp',
  'annapurna-base-camp',
  'annapurna-circuit',
  'manaslu-circuit',
  'langtang-valley',
  'everest-three-passes',
  'ghorepani-poon-hill',
  'mardi-himal',
  'upper-mustang',
]

const COMPARE_ROWS: { label: string; icon: typeof Clock; get: (d: Destination) => string }[] = [
  { label: 'Duration', icon: Clock, get: (d) => d.durationDays ?? '—' },
  { label: 'Max altitude', icon: TrendingUp, get: (d) => d.maxAltitude ?? '—' },
  { label: 'Difficulty', icon: Gauge, get: (d) => d.difficulty ?? '—' },
  { label: 'Best season', icon: CalendarCheck, get: (d) => d.bestSeason ?? '—' },
  { label: 'Cost / day', icon: Gauge, get: (d) => money(d) ?? '—' },
  { label: 'Permits', icon: FileText, get: (d) => (d.permits?.length ? `${d.permits.length} needed` : '—') },
]

function CompareTreks() {
  const pool = COMPARE_POOL.map(getDestination).filter((d): d is Destination => Boolean(d))
  const [picked, setPicked] = useState<string[]>([
    'everest-base-camp',
    'annapurna-base-camp',
    'manaslu-circuit',
  ])
  const chosen = picked.map(getDestination).filter((d): d is Destination => Boolean(d))

  const toggle = (slug: string) =>
    setPicked((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : prev.length >= 3 ? prev : [...prev, slug],
    )

  return (
    <section className="pb-16 sm:pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <p className="mb-2 inline-flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.18em] text-brand-500">
            <Scale size={13} /> Compare treks
          </p>
          <h2
            className="max-w-xl text-3xl font-extrabold leading-tight sm:text-4xl"
            style={{ fontFamily: 'Clash Display, Plus Jakarta Sans, sans-serif' }}
          >
            Put them side by side
          </h2>
          <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-[#55607a]">
            Pick up to three routes and see the days, altitude, difficulty, season, budget and permits
            together — the facts, nothing invented.
          </p>
        </div>

        {/* pick chips */}
        <div className="mb-5 flex flex-wrap gap-2">
          {pool.map((d) => {
            const on = picked.includes(d.slug)
            const full = picked.length >= 3 && !on
            return (
              <button
                key={d.slug}
                onClick={() => toggle(d.slug)}
                disabled={full}
                aria-pressed={on}
                className={
                  on
                    ? 'rounded-full bg-brand-500 px-3.5 py-1.5 text-[13px] font-bold text-white'
                    : full
                      ? 'cursor-not-allowed rounded-full border border-[#e4e6ec] bg-[#f6f4ef] px-3.5 py-1.5 text-[13px] font-semibold text-[#c2c6d0]'
                      : 'rounded-full border border-[#e4e6ec] bg-white px-3.5 py-1.5 text-[13px] font-semibold text-[#55607a] transition hover:border-brand-500/40 hover:text-[#16213b]'
                }
              >
                {d.shortName ?? d.name}
              </button>
            )
          })}
        </div>

        {/* comparison table */}
        {chosen.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#d7d4cc] bg-white p-10 text-center text-[15px] font-semibold text-[#55607a]">
            Pick a trek above to start comparing.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-3xl border border-[#e4e6ec] bg-white">
            <table className="w-full min-w-[560px] border-collapse text-left">
              <thead>
                <tr>
                  <th className="w-36 p-4" />
                  {chosen.map((d) => (
                    <th key={d.slug} className="border-l border-[#eceae4] p-4 align-top">
                      <div className="relative overflow-hidden rounded-xl">
                        <img
                          src={photo(d.slug, 320, 200)}
                          alt={d.name}
                          loading="lazy"
                          className="h-20 w-full object-cover"
                        />
                        <button
                          onClick={() => toggle(d.slug)}
                          aria-label={`Remove ${d.name}`}
                          className="absolute right-1.5 top-1.5 grid h-6 w-6 place-items-center rounded-full bg-black/55 text-white transition hover:bg-black/75"
                        >
                          <X size={13} />
                        </button>
                      </div>
                      <Link
                        to={`/destinations/${d.slug}`}
                        className="mt-2 block text-[14px] font-extrabold leading-tight text-[#16213b] hover:text-brand-500"
                      >
                        {d.shortName ?? d.name}
                      </Link>
                      <span className="text-[11.5px] text-[#9aa3b8]">{d.region}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {COMPARE_ROWS.map((row) => (
                  <tr key={row.label} className="border-t border-[#eceae4]">
                    <td className="p-4 align-top">
                      <span className="inline-flex items-center gap-1.5 text-[12.5px] font-bold uppercase tracking-wide text-[#9aa3b8]">
                        <row.icon size={14} className="text-brand-500" /> {row.label}
                      </span>
                    </td>
                    {chosen.map((d) => (
                      <td
                        key={d.slug}
                        className="border-l border-[#eceae4] p-4 align-top text-[14px] font-semibold text-[#16213b]"
                      >
                        {row.get(d)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  )
}

/* ───────────────────── Plan your trip — app-style tools ───────────────────── */
function PlanYourTrip() {
  const tools = [
    {
      icon: Map,
      color: RED,
      title: 'Explore the map',
      body: 'Every place pinned — filter by type, region and season, and see what’s nearby.',
      to: '/explore',
      cta: 'Open the map',
    },
    {
      icon: FileText,
      color: BLUE,
      title: 'Permits & costs',
      body: 'National-park tickets, restricted-area permits and the TIMS card — what each route needs.',
      to: '/permits',
      cta: 'Check permits',
    },
    {
      icon: ClipboardList,
      color: RED,
      title: 'Build a trip',
      body: 'Save routes, line up the days and keep everything for your trip in one place.',
      to: '/plan',
      cta: 'Start planning',
    },
    {
      icon: HeartPulse,
      color: BLUE,
      title: 'Altitude & safety',
      body: 'Acclimatisation guidance, warning signs and emergency numbers before you need them.',
      to: '/permits#safety',
      cta: 'Stay safe',
    },
  ]
  return (
    <section className="pb-0">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="mb-2 text-[12px] font-bold uppercase tracking-[0.18em] text-brand-500">
            Everything in one place
          </p>
          <h2
            className="max-w-xl text-3xl font-extrabold leading-tight sm:text-4xl"
            style={{ fontFamily: 'Clash Display, Plus Jakarta Sans, sans-serif' }}
          >
            Plan your trip, start to finish
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {tools.map((t) => (
            <Link
              key={t.title}
              to={t.to}
              className="group flex flex-col rounded-3xl border border-[#e4e6ec] bg-white p-6 transition hover:-translate-y-1 hover:shadow-lg"
            >
              <span
                className="grid h-12 w-12 place-items-center rounded-2xl"
                style={{ background: `${t.color}15`, color: t.color }}
              >
                <t.icon size={23} />
              </span>
              <h3 className="mt-5 text-[17px] font-bold">{t.title}</h3>
              <p className="mt-2 flex-1 text-[13.5px] leading-relaxed text-[#55607a]">{t.body}</p>
              <span className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-bold text-brand-500">
                {t.cta}
                <ArrowRight size={15} className="transition group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>
      </div>

      {/* full-bleed valley landscape below the cards. Only the bottom fades into
          the cream, for a tight hand-off to the footer. Desktop shows it all
          edge to edge; narrower screens crop to the village and pagoda. */}
      <img
        src={valleyArt}
        alt=""
        aria-hidden
        loading="lazy"
        decoding="async"
        className="pointer-events-none mt-8 block h-56 w-full select-none object-cover object-center [-webkit-mask-image:linear-gradient(to_bottom,transparent,#000_8%,#000_84%,transparent)] [mask-image:linear-gradient(to_bottom,transparent,#000_8%,#000_84%,transparent)] sm:h-64 lg:mt-10 lg:h-auto lg:aspect-[1974/346]"
      />
    </section>
  )
}
