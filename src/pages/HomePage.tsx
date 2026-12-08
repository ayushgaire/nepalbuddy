import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight, Map, FileText, HeartPulse, ClipboardList, Clock, TrendingUp,
  Gauge, Heart, SlidersHorizontal, X, ChevronDown, ChevronLeft, ChevronRight,
  Compass, Landmark, MapPin, Ticket, ExternalLink, CalendarDays,
} from 'lucide-react'
import { destinations, getDestination } from '@/data/destinations'
import { activities } from '@/data/activities'
import type { Activity, Destination } from '@/data/types'
import {
  upcomingEvents, monthShort, dayNum, formatRange, countdownLabel, isSoon, CATEGORY_COLOR,
} from '@/lib/events'
import HeroCarousel from '@/components/home/HeroCarousel'
import SmartImage from '@/components/SmartImage'
import BookingActions from '@/components/listings/BookingActions'
import topTreksArt from '@/assets/illustrations/top-treks-panorama.webp'
import valleyArt from '@/assets/illustrations/valley-landscape.webp'
import { photo, categoryGradient } from '@/lib/images'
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
      <ThingsToDo />
      <CulturePilgrimage />
      <WhatsHappening />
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

/* ───────────── Things to do — real, bookable experiences ─────────────
   Drawn from the activities catalogue (operator details checked 7 Dec 2026).
   A deliberately varied set — air, sky, water, jungle, food, gorge — so the home
   page reads as more than trekking. Each card opens the listing and books direct
   through the shared BookingActions; nothing here is invented inventory. */
const EXPERIENCE_SLUGS = [
  'buddha-air-everest-experience',
  'sunrise-paragliding',
  'grg-adventure-kayaking',
  'tiger-tops',
  'socialtours-cook-like-a-local',
  'the-last-resort',
]

function ThingsToDo() {
  const picks = EXPERIENCE_SLUGS.map((slug) => activities.find((a) => a.slug === slug)).filter(
    (a): a is Activity => Boolean(a),
  )

  return (
    <section className="pb-16 sm:pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 inline-flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.18em] text-brand-500">
              <Compass size={13} /> Beyond the trail
            </p>
            <h2
              className="max-w-xl text-3xl font-extrabold leading-tight sm:text-4xl"
              style={{ fontFamily: 'Clash Display, Plus Jakarta Sans, sans-serif' }}
            >
              Things to do in Nepal
            </h2>
            <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-[#55607a]">
              Fly the Everest skyline, glide over Phewa Lake, raft the Trishuli or cook a Newar meal —
              each run by a named operator you book direct.
            </p>
          </div>
          <Link
            to="/activities"
            className="inline-flex shrink-0 items-center gap-1.5 text-[14px] font-bold text-[#16213b] hover:text-brand-500"
          >
            Browse all experiences <ArrowRight size={16} />
          </Link>
        </div>

        {/* Phone: a swipeable collection with the next card peeking (Airbnb/Klook
            style) — not a tall single-column stack. Tablet/desktop: a grid. */}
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

/* ───────────── Culture & pilgrimage — real heritage, honest links ─────────────
   UNESCO-inscribed sites and great pilgrimage places from the destinations
   catalogue. Cards open the real guide; where an official online ticket exists
   (Lumbini's Development Trust), a "Book tickets" link points straight to it.
   The panorama above — a stupa and valley pagodas — leads the eye into the theme. */
const CULTURE_SLUGS = [
  'pashupatinath-temple',
  'boudhanath-stupa',
  'bhaktapur-durbar-square',
  'patan-durbar-square',
  'swayambhunath',
  'lumbini',
]

/** Heritage site → the real official ticket page in the activities catalogue. */
const CULTURE_TICKET: Record<string, string> = {
  lumbini: 'lumbini-development-trust',
}

function CulturePilgrimage() {
  const sites = CULTURE_SLUGS.map(getDestination).filter((d): d is Destination => Boolean(d))

  return (
    <section className="pb-16 sm:pb-20">
      {/* full-bleed Himalayan panorama (stupa + valley pagodas), fading into the
          cream top and bottom — the hand-off from "things to do" into culture. */}
      <img
        src={topTreksArt}
        alt=""
        aria-hidden
        loading="lazy"
        decoding="async"
        className="pointer-events-none mb-9 block h-36 w-full select-none object-cover object-[68%_50%] [-webkit-mask-image:linear-gradient(to_bottom,transparent,#000_16%,#000_84%,transparent)] [mask-image:linear-gradient(to_bottom,transparent,#000_16%,#000_84%,transparent)] sm:h-44 lg:mb-12 lg:h-auto lg:aspect-[2172/259]"
      />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 inline-flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.18em] text-brand-500">
              <Landmark size={13} /> Temples & heritage
            </p>
            <h2
              className="max-w-xl text-3xl font-extrabold leading-tight sm:text-4xl"
              style={{ fontFamily: 'Clash Display, Plus Jakarta Sans, sans-serif' }}
            >
              Culture &amp; pilgrimage
            </h2>
            <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-[#55607a]">
              The valley’s UNESCO World Heritage squares and stupas, and the Buddha’s birthplace at
              Lumbini — every one a real place with its own guide.
            </p>
          </div>
          <Link
            to="/explore?cat=Religious%20Sites"
            className="inline-flex shrink-0 items-center gap-1.5 text-[14px] font-bold text-[#16213b] hover:text-brand-500"
          >
            Browse all sites <ArrowRight size={16} />
          </Link>
        </div>

        {/* Phone: swipeable collection with the next card peeking. Tablet/desktop: grid. */}
        <ul className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-2 [-ms-overflow-style:none] [scrollbar-width:none] sm:grid sm:snap-none sm:grid-cols-2 sm:gap-5 sm:overflow-visible lg:grid-cols-3">
          {sites.map((d) => {
            const ticketSlug = CULTURE_TICKET[d.slug]
            const ticket = ticketSlug ? activities.find((a) => a.slug === ticketSlug) : undefined
            return (
              <li
                key={d.slug}
                className="group relative flex w-[82%] shrink-0 snap-start flex-col overflow-hidden rounded-3xl border border-[#e4e6ec] bg-white transition hover:-translate-y-1 hover:shadow-lift sm:w-auto"
              >
                <Link
                  to={`/destinations/${d.slug}`}
                  aria-label={`${d.name} — view guide`}
                  className="absolute inset-0 z-10"
                />
                <div className="relative aspect-[16/10] overflow-hidden">
                  <img
                    src={photo(d.slug, 800, 500)}
                    alt={d.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                  <span className="absolute left-3 top-3 rounded-full bg-black/55 px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-wide text-white backdrop-blur-sm">
                    UNESCO World Heritage
                  </span>
                  <div className="absolute inset-x-0 bottom-0 p-4">
                    <h3 className="text-[17px] font-extrabold leading-tight text-white drop-shadow">
                      {d.shortName ?? d.name}
                    </h3>
                    <p className="mt-0.5 text-[12.5px] font-medium text-white/80">{d.region}</p>
                  </div>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <p className="flex-1 text-[13.5px] leading-relaxed text-[#55607a]">{d.tagline}</p>
                  <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
                    <Link
                      to={`/destinations/${d.slug}`}
                      className="relative z-20 inline-flex items-center gap-1.5 text-[13px] font-bold text-brand-600 hover:text-brand-700"
                    >
                      Plan a visit <ArrowRight size={15} />
                    </Link>
                    {ticket && (
                      <a
                        href={ticket.bookingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Book tickets — ${ticket.operator}`}
                        className="relative z-20 inline-flex items-center gap-1.5 rounded-full border border-[#e4e6ec] px-3 py-1 text-[12px] font-bold text-[#16213b] transition hover:border-brand-500/40 hover:text-brand-600"
                      >
                        <Ticket size={13} /> Book tickets <ExternalLink size={12} />
                      </a>
                    )}
                  </div>
                </div>
              </li>
            )
          })}
        </ul>

        <p className="mt-6 max-w-3xl text-[12px] leading-relaxed text-[#9aa3b8]">
          All six are inscribed on the UNESCO World Heritage List. Entry tickets are sold on site; where an
          official online ticket exists, “Book tickets” links straight to it.
        </p>
      </div>
    </section>
  )
}

/* ───────────── What's happening — the next few real festivals ─────────────
   A teaser into the /events calendar. Dates are the cross-referenced estimates
   from the events catalogue (lunar calendar — reconfirmed closer to the time),
   and past festivals fall off on their own, so this never shows stale dates. */
function WhatsHappening() {
  const happening = upcomingEvents().slice(0, 4)
  if (happening.length === 0) return null

  return (
    <section className="pb-16 sm:pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 inline-flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.18em] text-brand-500">
              <CalendarDays size={13} /> Festivals &amp; events
            </p>
            <h2
              className="max-w-xl text-3xl font-extrabold leading-tight sm:text-4xl"
              style={{ fontFamily: 'Clash Display, Plus Jakarta Sans, sans-serif' }}
            >
              What’s happening in Nepal
            </h2>
            <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-[#55607a]">
              Time your trip with a festival. These are the next few coming up — estimated dates that
              follow the lunar calendar, so reconfirm before you book.
            </p>
          </div>
          <Link
            to="/events"
            className="inline-flex shrink-0 items-center gap-1.5 text-[14px] font-bold text-[#16213b] hover:text-brand-500"
          >
            See the full calendar <ArrowRight size={16} />
          </Link>
        </div>

        {/* Phone: swipeable strip with the next card peeking. Tablet/desktop: grid. */}
        <ul className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-2 [-ms-overflow-style:none] [scrollbar-width:none] sm:grid sm:snap-none sm:grid-cols-2 sm:gap-5 sm:overflow-visible lg:grid-cols-4">
          {happening.map((ev) => {
            const color = CATEGORY_COLOR[ev.category]
            const soon = isSoon(ev)
            return (
              <li key={ev.slug} className="w-[78%] shrink-0 snap-start sm:w-auto">
                <Link
                  to="/events"
                  aria-label={`${ev.name} — ${formatRange(ev)}`}
                  className="group flex h-full gap-3.5 rounded-3xl border bg-white p-4 transition hover:-translate-y-1 hover:shadow-lift"
                  style={{ borderColor: soon ? `${color}55` : '#e4e6ec' }}
                >
                  <div
                    className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-2xl"
                    style={{ background: `${color}14`, color }}
                  >
                    <span className="text-[10px] font-bold uppercase tracking-wide">{monthShort(ev)}</span>
                    <span className="text-xl font-extrabold leading-none tabular-nums">{dayNum(ev)}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    {soon ? (
                      <span className="inline-block rounded-full bg-brand-500 px-2 py-0.5 text-[10.5px] font-bold text-white">
                        {countdownLabel(ev)}
                      </span>
                    ) : (
                      <span className="text-[11px] font-bold uppercase tracking-wide" style={{ color }}>
                        {ev.category}
                      </span>
                    )}
                    <h3 className="mt-1.5 text-[15px] font-extrabold leading-tight text-[#16213b] group-hover:text-brand-600">
                      {ev.name}
                    </h3>
                    <p className="mt-1 text-[12px] font-semibold text-[#55607a]">{formatRange(ev)}</p>
                    <p className="mt-0.5 inline-flex items-center gap-1 text-[11.5px] text-[#9aa3b8]">
                      <MapPin size={11} className="shrink-0" /> <span className="truncate">{ev.location}</span>
                    </p>
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>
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
