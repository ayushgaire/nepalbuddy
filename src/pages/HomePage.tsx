import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight, Map, FileText, HeartPulse, ClipboardList, Clock, TrendingUp,
  Gauge, Heart, SlidersHorizontal, X, ChevronDown, ChevronLeft, ChevronRight,
  MapPin, PawPrint, Zap, Waves, ExternalLink,
} from 'lucide-react'
import { destinations, getDestination } from '@/data/destinations'
import { activities } from '@/data/activities'
import type { Activity, Destination, Category } from '@/data/types'
import HeroCarousel from '@/components/home/HeroCarousel'
import SmartImage from '@/components/SmartImage'
import BookingActions from '@/components/listings/BookingActions'
import valleyArt from '@/assets/illustrations/valley-landscape.webp'
import { photo, categoryGradient, localImage } from '@/lib/images'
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
      <WildlifeSafari />
      <AdventureNepal />
      <LakesOutdoors />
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

/* Section header shared by the three "other side of Nepal" collections below. */
function SectionHead({
  icon: Icon, eyebrow, title, blurb, to, cta,
}: {
  icon: typeof PawPrint
  eyebrow: string
  title: string
  blurb: string
  to: string
  cta: string
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="mb-2 inline-flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.18em] text-brand-500">
          <Icon size={13} /> {eyebrow}
        </p>
        <h2
          className="max-w-xl text-3xl font-extrabold leading-tight sm:text-4xl"
          style={{ fontFamily: 'Clash Display, Plus Jakarta Sans, sans-serif' }}
        >
          {title}
        </h2>
        <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-[#55607a]">{blurb}</p>
      </div>
      <Link
        to={to}
        className="inline-flex shrink-0 items-center gap-1.5 text-[14px] font-bold text-[#16213b] hover:text-brand-500"
      >
        {cta} <ArrowRight size={16} />
      </Link>
    </div>
  )
}

/* A place card (destination) with a real local photo or a themed gradient — never a
   random placeholder. Opens the guide, with an optional "book direct" chip. */
function PlaceCard({
  dest, gradientCat, action, book,
}: {
  dest: Destination
  gradientCat: Category
  action: string
  book?: { label: string; url: string }
}) {
  const src = localImage(dest.slug)
  return (
    <li className="group relative flex w-[82%] shrink-0 snap-start flex-col overflow-hidden rounded-3xl border border-[#e4e6ec] bg-white transition hover:-translate-y-1 hover:shadow-lift sm:w-auto">
      <Link to={`/destinations/${dest.slug}`} aria-label={`${dest.name} — view guide`} className="absolute inset-0 z-10" />
      <div className="relative aspect-[16/10] overflow-hidden" style={{ backgroundImage: categoryGradient(gradientCat) }}>
        {src && (
          <img
            src={src}
            alt={dest.name}
            loading="lazy"
            className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-105"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-4">
          <h3 className="text-[17px] font-extrabold leading-tight text-white drop-shadow">
            {dest.shortName ?? dest.name}
          </h3>
          <p className="mt-0.5 text-[12.5px] font-medium text-white/80">{dest.region}</p>
        </div>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="flex-1 text-[13.5px] leading-relaxed text-[#55607a]">{dest.tagline}</p>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
          <Link
            to={`/destinations/${dest.slug}`}
            className="relative z-20 inline-flex items-center gap-1.5 text-[13px] font-bold text-brand-600 hover:text-brand-700"
          >
            {action} <ArrowRight size={15} />
          </Link>
          {book && (
            <a
              href={book.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={book.label}
              className="relative z-20 inline-flex items-center gap-1.5 rounded-full border border-[#e4e6ec] px-3 py-1 text-[12px] font-bold text-[#16213b] transition hover:border-brand-500/40 hover:text-brand-600"
            >
              {book.label} <ExternalLink size={12} />
            </a>
          )}
        </div>
      </div>
    </li>
  )
}

/* ───────────── Wildlife & jungle safari — the Terai lowlands ─────────────
   The non-mountain Nepal: sal forest and grassland national parks with real
   wildlife. Each card opens the park guide; where a lodge/operator takes direct
   bookings (Tiger Tops, Koshi Tappu camp) a "Book a safari" chip links to it. */
const WILDLIFE_SLUGS = ['chitwan-national-park', 'bardia-national-park', 'koshi-tappu']
/** Park → the real safari operator in the activities catalogue. */
const WILDLIFE_BOOK: Record<string, string> = {
  'chitwan-national-park': 'tiger-tops',
  'bardia-national-park': 'tiger-tops',
  'koshi-tappu': 'koshi-tappu-wildlife-camp',
}

function WildlifeSafari() {
  const parks = WILDLIFE_SLUGS.map(getDestination).filter((d): d is Destination => Boolean(d))

  return (
    <section className="pb-16 sm:pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHead
          icon={PawPrint}
          eyebrow="Into the jungle"
          title="Wildlife & jungle safari"
          blurb="Trade the peaks for sal forest and grassland. In the Terai lowlands you can track one-horned rhinos, look for a wild Bengal tiger and spot hundreds of birds — jeep, canoe or on foot."
          to="/explore?cat=Wildlife%20%26%20Safari"
          cta="Browse all parks"
        />

        <ul className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-2 [-ms-overflow-style:none] [scrollbar-width:none] sm:grid sm:snap-none sm:grid-cols-2 sm:gap-5 sm:overflow-visible lg:grid-cols-3">
          {parks.map((d) => {
            const opSlug = WILDLIFE_BOOK[d.slug]
            const op = opSlug ? activities.find((a) => a.slug === opSlug) : undefined
            return (
              <PlaceCard
                key={d.slug}
                dest={d}
                gradientCat="Wildlife & Safari"
                action="Explore the park"
                book={op ? { label: 'Book a safari', url: op.bookingUrl } : undefined}
              />
            )
          })}
        </ul>

        <p className="mt-6 max-w-3xl text-[12px] leading-relaxed text-[#9aa3b8]">
          Park entry and guides are arranged on site or through your lodge. “Book a safari” links straight
          to the operator — you book and pay them directly.
        </p>
      </div>
    </section>
  )
}

/* ───────────── Adventure & adrenaline — bookable experiences ─────────────
   Water, air and gorge adventures from the activities catalogue (operator details
   checked 7 Dec 2026). Each card books direct through the shared BookingActions. */
const ADVENTURE_SLUGS = [
  'grg-adventure-kayaking',
  'the-last-resort',
  'sunrise-paragliding',
  'the-cliff-nepal',
  'highground-adventures',
  'himalayan-single-track',
]

function AdventureNepal() {
  const picks = ADVENTURE_SLUGS.map((slug) => activities.find((a) => a.slug === slug)).filter(
    (a): a is Activity => Boolean(a),
  )

  return (
    <section className="pb-16 sm:pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHead
          icon={Zap}
          eyebrow="Get the blood going"
          title="Adventure & adrenaline"
          blurb="Raft the Trishuli, leap off a gorge bridge at Kushma, fly a tandem glider over Phewa Lake or ride singletrack in the hills — each run by a named operator you book direct."
          to="/activities"
          cta="Browse all experiences"
        />

        <ul className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-2 [-ms-overflow-style:none] [scrollbar-width:none] sm:grid sm:snap-none sm:grid-cols-2 sm:gap-5 sm:overflow-visible lg:grid-cols-3">
          {picks.map((act) => (
            <li
              key={act.slug}
              className="group flex w-[82%] shrink-0 snap-start flex-col overflow-hidden rounded-3xl border border-[#e4e6ec] bg-white transition hover:-translate-y-1 hover:shadow-lift sm:w-auto"
            >
              <Link
                to={`/activities#${act.slug}`}
                aria-label={`${act.name} — ${act.operator}`}
                className="relative block aspect-[16/10] overflow-hidden"
              >
                <SmartImage
                  src={act.image}
                  alt={act.name}
                  gradient={categoryGradient('Adventure')}
                  className="h-full w-full"
                  imgClassName="transition duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />
                <h3 className="absolute inset-x-0 bottom-0 p-4 text-[17px] font-extrabold leading-tight text-white drop-shadow">
                  {act.name}
                </h3>
              </Link>
              <div className="flex flex-1 flex-col p-5">
                <p className="text-[13px] font-bold text-[#16213b]">{act.operator}</p>
                <p className="mt-1 inline-flex items-center gap-1 text-[12px] text-[#9aa3b8]">
                  <MapPin size={12} /> {act.location}
                </p>
                <p className="mt-2 text-[13px] leading-relaxed text-[#55607a]">{act.description}</p>
                <div className="mt-4 border-t border-[#eceae4] pt-4 [margin-top:auto]">
                  <BookingActions info={act} name={`${act.name} — ${act.operator}`} />
                </div>
              </div>
            </li>
          ))}
        </ul>

        <p className="mt-6 max-w-3xl text-[12px] leading-relaxed text-[#9aa3b8]">
          Operator details are provider-published and were checked on 7 December 2026. You book and pay
          each operator directly — NepalBuddy takes no payment.
        </p>
      </div>
    </section>
  )
}

/* ───────────── Lakes & the outdoors — slow days away from the peaks ─────────────
   Pokhara's lakes, remote Rara and the tea-hill ponds. Real place guides; photos
   where we have them, a themed water gradient where we don't. */
const LAKE_SLUGS = ['phewa-lake', 'begnas-lake', 'rara-lake', 'mai-pokhari']

function LakesOutdoors() {
  const lakes = LAKE_SLUGS.map(getDestination).filter((d): d is Destination => Boolean(d))

  return (
    <section className="pb-16 sm:pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHead
          icon={Waves}
          eyebrow="Still water"
          title="Lakes & the outdoors"
          blurb="Not every day needs a summit. Row out on a Pokhara lake, find the quiet of Begnas, or make the long trip to Rara in the far west — calm days on the water."
          to="/explore?cat=Lakes"
          cta="Browse all lakes"
        />

        <ul className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-2 [-ms-overflow-style:none] [scrollbar-width:none] sm:grid sm:snap-none sm:grid-cols-2 sm:gap-5 sm:overflow-visible lg:grid-cols-4">
          {lakes.map((d) => (
            <PlaceCard key={d.slug} dest={d} gradientCat="Lakes" action="Plan a visit" />
          ))}
        </ul>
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

        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {tools.map((t) => (
            <Link
              key={t.title}
              to={t.to}
              className="group flex flex-col rounded-3xl border border-[#e4e6ec] bg-white p-4 transition hover:-translate-y-1 hover:shadow-lg sm:p-6"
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
