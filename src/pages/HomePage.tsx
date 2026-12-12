import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight, Map, FileText, HeartPulse, ClipboardList, Clock, TrendingUp,
  Gauge, Heart, SlidersHorizontal, X, ChevronDown, ChevronLeft, ChevronRight,
  MapPin, ExternalLink,
} from 'lucide-react'
import { destinations, getDestination } from '@/data/destinations'
import { activities } from '@/data/activities'
import type { Activity, Destination, Category } from '@/data/types'
import AskNepalHero from '@/components/home/AskNepalHero'
import NepalRightNow from '@/components/home/NepalRightNow'
import DiscoveryRail from '@/components/discovery/DiscoveryRail'
import SmartImage from '@/components/SmartImage'
import BookingActions from '@/components/listings/BookingActions'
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

const ALL_TREKS = destinations.filter((d) => d.category === 'Treks')

/* The home page, thinned to a clear spine (brief §E):
   ask → right-now → find your trek → beyond the peaks → experiences → plan.
   One primary action up top, real hierarchy, fewer repeated card rows. */
export default function HomePage() {
  return (
    <div className="bg-paper text-ink">
      <Seo path="/" />
      <AskNepalHero />
      <NepalRightNow />
      <FindYourTrek />
      <BeyondThePeaks />
      <Experiences />
      <PlanYourTrip />
    </div>
  )
}

/* ───────────── Find your trek — live filter (kept: the working 24-trek filter) ───────────── */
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
    <p className="text-[14px] font-semibold text-muted">
      <span className="text-ink">{matches.length}</span>{' '}
      {matches.length === 1 ? 'trek' : 'treks'} match
    </p>
  )

  return (
    <section className="pt-14 pb-6 sm:pt-16 sm:pb-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <p className="mb-1.5 inline-flex items-center gap-2 text-[13px] font-semibold text-brand-600">
            <SlidersHorizontal size={14} /> Find your trek
          </p>
          <h2
            className="max-w-xl text-[26px] font-bold leading-tight text-ink sm:text-[32px]"
            style={{ fontFamily: 'Clash Display, Plus Jakarta Sans, sans-serif' }}
          >
            Match a route to your trip
          </h2>
          <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-muted">
            Pick how long you have, how hard you want it and where — we’ll show the routes that fit,
            with the real numbers.
          </p>
        </div>

        {/* Filters — desktop: expanded card */}
        <div className="hidden space-y-4 rounded-token-xl border border-line bg-surface p-5 sm:p-6 lg:block">
          <ChipRow label="Duration" options={DUR_OPTIONS} value={dur} onChange={setDur} />
          <ChipRow label="Difficulty" options={DIFF_OPTIONS} value={diff} onChange={setDiff} />
          <ChipRow label="Region" options={REGION_OPTIONS} value={region} onChange={setRegion} />
        </div>

        {/* Filters — phone: one "Filters" button; iPad: compact, always shown */}
        <div className="lg:hidden">
          <button
            type="button"
            onClick={() => setFiltersOpen((o) => !o)}
            aria-expanded={filtersOpen}
            aria-controls="trek-filter-panel"
            className="flex w-full items-center justify-between rounded-token-lg border border-line bg-surface px-4 py-3 text-[14px] font-bold text-ink sm:hidden"
          >
            <span className="inline-flex items-center gap-2">
              <SlidersHorizontal size={16} /> Filters{activeCount > 0 ? ` · ${activeCount}` : ''}
            </span>
            <ChevronDown size={18} className={cn('transition-transform', filtersOpen && 'rotate-180')} />
          </button>

          <div
            id="trek-filter-panel"
            className={cn(
              'space-y-3 rounded-token-lg border border-line bg-surface p-4 sm:space-y-4 sm:p-5',
              filtersOpen ? 'mt-2' : 'hidden sm:block',
            )}
          >
            <ChipRow label="Duration" options={DUR_OPTIONS} value={dur} onChange={setDur} />
            <ChipRow label="Difficulty" options={DIFF_OPTIONS} value={diff} onChange={setDiff} />
            <ChipRow label="Region" options={REGION_OPTIONS} value={region} onChange={setRegion} />
          </div>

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

        {/* Results header — desktop */}
        <div className="mt-6 hidden items-center justify-between lg:flex">
          {count}
          <Link to={exploreHref} className="inline-flex items-center gap-1.5 text-[14px] font-bold text-ink hover:text-brand-600">
            Open in Explore <ArrowRight size={16} />
          </Link>
        </div>

        {/* Results header — phone + iPad */}
        <div className="mt-5 flex items-center justify-between gap-3 lg:hidden">
          {count}
          {matches.length > 0 && (
            <Link
              to={exploreHref}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-[13px] font-bold text-white transition hover:bg-brand-600"
            >
              View all {matches.length} {matches.length === 1 ? 'trek' : 'treks'} <ArrowRight size={15} />
            </Link>
          )}
        </div>

        {matches.length === 0 ? (
          <div className="mt-4 rounded-token-xl border border-dashed border-[#d7d4cc] bg-surface p-10 text-center">
            <p className="text-[15px] font-semibold text-ink">No treks match that combination.</p>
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
            <div className="mb-3 flex justify-end gap-2 sm:hidden">
              <button
                type="button"
                onClick={() => scrollByCard(-1)}
                aria-label="Previous trek"
                className="grid h-10 w-10 place-items-center rounded-full border border-line bg-surface text-ink transition hover:border-brand-500/40 active:scale-95"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                onClick={() => scrollByCard(1)}
                aria-label="Next trek"
                className="grid h-10 w-10 place-items-center rounded-full border border-line bg-surface text-ink transition hover:border-brand-500/40 active:scale-95"
              >
                <ChevronRight size={18} />
              </button>
            </div>

            <ul
              ref={scrollerRef}
              className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-2 sm:grid sm:snap-none sm:grid-cols-2 sm:gap-5 sm:overflow-visible md:grid-cols-3 lg:grid-cols-4"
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
  label, options, value, onChange,
}: {
  label: string
  options: { key: T; label: string }[]
  value: T
  onChange: (v: T) => void
}) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
      <span className="w-24 shrink-0 text-[12px] font-bold uppercase tracking-wide text-faint">{label}</span>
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
                  : 'rounded-full border border-line bg-paper px-3.5 py-1.5 text-[13px] font-semibold text-muted transition hover:border-brand-500/40 hover:text-ink'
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
    <article className="group relative flex flex-col overflow-hidden rounded-token-xl border border-line bg-surface transition hover:-translate-y-1 hover:shadow-lift">
      <Link to={`/destinations/${dest.slug}`} aria-label={`${dest.name} — view trek`} className="absolute inset-0 z-10" />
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
          className="absolute right-3 top-3 z-20 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-ink shadow transition hover:bg-white"
        >
          <Heart size={16} className={saved ? 'fill-brand-500 text-brand-500' : ''} />
        </button>
        <div className="absolute inset-x-0 bottom-0 p-4">
          <h3 className="text-[17px] font-bold leading-tight text-white">{dest.shortName ?? dest.name}</h3>
          <p className="mt-0.5 text-[12.5px] font-medium text-white/80">{dest.region}</p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 px-4 py-3.5 text-[12.5px] font-semibold text-muted">
        {dest.durationDays && (
          <span className="inline-flex items-center gap-1.5"><Clock size={14} className="text-brand-500" /> {dest.durationDays}</span>
        )}
        {dest.maxAltitude && (
          <span className="inline-flex items-center gap-1.5"><TrendingUp size={14} className="text-brand-500" /> {dest.maxAltitude}</span>
        )}
        {cost && (
          <span className="inline-flex items-center gap-1.5">
            <Gauge size={14} className="text-brand-500" /> {cost}
            <span className="font-normal text-faint">/day</span>
          </span>
        )}
      </div>
    </article>
  )
}

/* ───────────── Beyond the peaks — one rail replacing the old wildlife + lakes rows ─────────────
   The non-mountain Nepal in a single compact rail: jungle parks and still-water lakes. */
const BEYOND_SLUGS = [
  'chitwan-national-park', 'phewa-lake', 'bardia-national-park', 'begnas-lake',
  'rara-lake', 'koshi-tappu',
]

function BeyondThePeaks() {
  const places = BEYOND_SLUGS.map(getDestination).filter((d): d is Destination => Boolean(d))
  return (
    <section className="pb-14 sm:pb-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <DiscoveryRail
          kicker="The other side of Nepal"
          title="Beyond the peaks"
          to="/explore"
          cta="Browse everything"
          ariaLabel="Jungle parks and lakes"
        >
          {places.map((d) => (
            <li key={d.slug} className="w-[72%] shrink-0 snap-start sm:w-[300px]">
              <PlaceCard dest={d} />
            </li>
          ))}
        </DiscoveryRail>
      </div>
    </section>
  )
}

function PlaceCard({ dest }: { dest: Destination }) {
  const src = localImage(dest.slug)
  const gradientCat: Category = dest.category
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-token-xl border border-line bg-surface transition hover:-translate-y-1 hover:shadow-lift">
      <Link to={`/destinations/${dest.slug}`} aria-label={`${dest.name} — view guide`} className="absolute inset-0 z-10" />
      <div className="relative aspect-[16/10] overflow-hidden" style={{ backgroundImage: categoryGradient(gradientCat) }}>
        {src && (
          <img src={src} alt={dest.name} loading="lazy" className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-105" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-4">
          <h3 className="text-[17px] font-bold leading-tight text-white drop-shadow">{dest.shortName ?? dest.name}</h3>
          <p className="mt-0.5 text-[12.5px] font-medium text-white/80">{dest.region}</p>
        </div>
      </div>
      <p className="flex-1 p-4 text-[13.5px] leading-relaxed text-muted">{dest.tagline}</p>
    </article>
  )
}

/* ───────────── Experiences you can book — the activities rail (keeps direct booking) ───────────── */
const ADVENTURE_SLUGS = [
  'grg-adventure-kayaking', 'the-last-resort', 'sunrise-paragliding',
  'the-cliff-nepal', 'highground-adventures', 'himalayan-single-track',
]

function Experiences() {
  const picks = ADVENTURE_SLUGS.map((slug) => activities.find((a) => a.slug === slug)).filter(
    (a): a is Activity => Boolean(a),
  )
  return (
    <section className="pb-14 sm:pb-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <DiscoveryRail
          kicker="Get the blood going"
          title="Experiences you can book"
          to="/activities"
          cta="All experiences"
          ariaLabel="Bookable adventure experiences"
        >
          {picks.map((act) => (
            <li
              key={act.slug}
              className="group flex w-[80%] shrink-0 snap-start flex-col overflow-hidden rounded-token-xl border border-line bg-surface transition hover:-translate-y-1 hover:shadow-lift sm:w-[320px]"
            >
              <Link to={`/activities#${act.slug}`} aria-label={`${act.name} — ${act.operator}`} className="relative block aspect-[16/10] overflow-hidden">
                <SmartImage src={act.image} alt={act.name} gradient={categoryGradient('Adventure')} className="h-full w-full" imgClassName="transition duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />
                <h3 className="absolute inset-x-0 bottom-0 p-4 text-[17px] font-bold leading-tight text-white drop-shadow">{act.name}</h3>
              </Link>
              <div className="flex flex-1 flex-col p-4">
                <p className="text-[13px] font-bold text-ink">{act.operator}</p>
                <p className="mt-1 inline-flex items-center gap-1 text-[12px] text-faint"><MapPin size={12} /> {act.location}</p>
                <div className="mt-4 border-t border-line pt-4 [margin-top:auto]">
                  <BookingActions kind="activity" slug={act.slug} info={act} name={`${act.name} — ${act.operator}`} />
                </div>
              </div>
            </li>
          ))}
        </DiscoveryRail>
        <p className="mt-5 max-w-3xl text-[12px] leading-relaxed text-faint">
          Operator details are provider-published and were checked on 7 December 2026. You book and pay
          each operator directly — NepalBuddy takes no payment.
        </p>
      </div>
    </section>
  )
}

/* ───────────── Plan your trip — app-style tools ───────────── */
function PlanYourTrip() {
  const RED = '#c85a2e'
  const BLUE = '#003893'
  const tools = [
    { icon: Map, color: RED, title: 'Explore the map', body: 'Every place pinned — filter by type, region and season, and see what’s nearby.', to: '/explore', cta: 'Open the map' },
    { icon: FileText, color: BLUE, title: 'Permits & costs', body: 'National-park tickets, restricted-area permits and the TIMS card — what each route needs.', to: '/permits', cta: 'Check permits' },
    { icon: ClipboardList, color: RED, title: 'Build a trip', body: 'Save routes, line up the days and keep everything for your trip in one place.', to: '/plan', cta: 'Start planning' },
    { icon: HeartPulse, color: BLUE, title: 'Altitude & safety', body: 'Acclimatisation guidance, warning signs and emergency numbers before you need them.', to: '/permits#safety', cta: 'Stay safe' },
  ]
  return (
    <section className="pb-16 sm:pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-7">
          <p className="mb-1.5 text-[13px] font-semibold text-brand-600">Everything in one place</p>
          <h2
            className="max-w-xl text-[26px] font-bold leading-tight text-ink sm:text-[32px]"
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
              className="group flex flex-col rounded-token-xl border border-line bg-surface p-4 transition hover:-translate-y-1 hover:shadow-lg sm:p-6"
            >
              <span className="grid h-12 w-12 place-items-center rounded-token-lg" style={{ background: `${t.color}15`, color: t.color }}>
                <t.icon size={23} />
              </span>
              <h3 className="mt-5 text-[17px] font-bold">{t.title}</h3>
              <p className="mt-2 flex-1 text-[13.5px] leading-relaxed text-muted">{t.body}</p>
              <span className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-bold text-brand-500">
                {t.cta}
                <ArrowRight size={15} className="transition group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
