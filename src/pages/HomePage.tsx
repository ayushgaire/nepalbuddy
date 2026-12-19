import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight, Compass, SlidersHorizontal, Clock, TrendingUp, Gauge, Heart,
  X, ChevronDown, ChevronLeft, ChevronRight, MapPin, Mail,
} from 'lucide-react'
import { destinations } from '@/data/destinations'
import { activities } from '@/data/activities'
import type { Activity, Destination } from '@/data/types'
import AskNepalHero from '@/components/home/AskNepalHero'
import WhatToDoToday from '@/components/home/today/WhatToDoToday'
import NepalHappeningNow from '@/components/home/NepalHappeningNow'
import StarterTrips from '@/components/home/StarterTrips'
import JustLanded from '@/components/home/JustLanded'
import DiscoveryRail from '@/components/discovery/DiscoveryRail'
import SmartImage from '@/components/SmartImage'
import BookingActions from '@/components/listings/BookingActions'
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

const ALL_TREKS = destinations.filter((d) => d.category === 'Treks')

/* Home spine, consolidated: ask → right now → find your trip (ready-made +
   build your own in one place) → just landed → what's happening → experiences.
   Every feature kept, fewer sections, less text. */
export default function HomePage() {
  return (
    <div className="bg-paper text-ink">
      <Seo path="/" />
      <AskNepalHero />
      <WhatToDoToday />
      <FindYourTrip />
      <JustLanded />
      <div className="bg-surface pt-8 sm:pt-10">
        <NepalHappeningNow />
      </div>
      <Experiences />
      <ListYourBusiness />
    </div>
  )
}

/* ───────────── List your business — a slim operator invitation above the footer.
   Presentation + mailto only. No approval claims, no stock imagery. ───────────── */
const LISTING_MAILTO =
  'mailto:team@codyza.com' +
  '?subject=NepalBuddy%20business%20listing%20enquiry' +
  '&body=' +
  encodeURIComponent(
    'Business name:\n' +
      'Business type (hotel, lodge, homestay, trek agency, experience):\n' +
      'Town or district:\n' +
      'Website, map, or booking link:\n' +
      'Contact name (optional):\n',
  )

function ListYourBusiness() {
  return (
    <section aria-labelledby="list-business-heading" className="pb-16 pt-4 sm:pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-token-xl border border-gold-500/40 bg-surface px-6 py-8 shadow-card sm:px-10 sm:py-10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between lg:gap-10">
            <div className="max-w-2xl">
              <p className="eyebrow-luxe mb-3">
                <Compass size={15} /> For operators
              </p>
              <h2 id="list-business-heading" className="h-luxe text-[26px] leading-tight text-ink-900 sm:text-[32px]">
                List your business on NepalBuddy
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-muted">
                Run a hotel, lodge, homestay, trek agency, or local experience in Nepal? Email us your
                business name, location, and a link where we can learn more. Our team reviews
                submissions before they go live.
              </p>
            </div>
            <div className="flex shrink-0 flex-col items-start gap-2 lg:items-end">
              <a href={LISTING_MAILTO} className="btn-primary">
                <Mail size={17} /> Email our listings team
              </a>
              <a
                href="mailto:team@codyza.com"
                className="select-all text-[13px] font-semibold text-brand-600 hover:text-brand-700"
              >
                team@codyza.com
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ───────────── Find your trip — ready-made routes + the live trek filter, merged ───────────── */
function FindYourTrip() {
  const [tab, setTab] = useState<'ready' | 'build'>('ready')
  return (
    <section id="find-a-trip" className="relative scroll-mt-24 overflow-hidden pb-12 pt-12 sm:pb-16 sm:pt-16">
      <div className="nb-contour pointer-events-none absolute inset-0" aria-hidden />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow-luxe mb-2">
              <Compass size={15} /> Plan a trip
            </p>
            <h2 className="h-luxe text-[32px] leading-tight text-ink sm:text-[42px]">
              Find your trip
            </h2>
          </div>
          <div role="tablist" aria-label="How to find a trip" className="inline-flex rounded-full border border-line bg-surface p-1">
            <TabButton on={tab === 'ready'} onClick={() => setTab('ready')}>Ready-made routes</TabButton>
            <TabButton on={tab === 'build'} onClick={() => setTab('build')}>Build your own</TabButton>
          </div>
        </div>

        {tab === 'ready' ? (
          <>
            <StarterTrips />
            <div className="mt-5">
              <Link to="/explore?cat=Treks" className="inline-flex items-center gap-1.5 text-[14px] font-bold text-ink hover:text-brand-600">
                Browse all treks <ArrowRight size={16} />
              </Link>
            </div>
          </>
        ) : (
          <TrekFinder />
        )}
      </div>
    </section>
  )
}

function TabButton({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={on}
      onClick={onClick}
      className={cn(
        'rounded-full px-4 py-2 text-[13px] font-bold transition',
        on ? 'bg-ink text-white' : 'text-muted hover:text-ink',
      )}
    >
      {children}
    </button>
  )
}

/* The live 24-trek filter (filters + results), without its own heading. */
function TrekFinder() {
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
    <div className="flex flex-wrap items-center gap-3">
      <p aria-live="polite" className="text-[14px] font-semibold text-muted">
        Showing {Math.min(matches.length, 8)} of{' '}
        <span className="text-ink">{matches.length}</span>{' '}
        {matches.length === 1 ? 'trek' : 'treks'}
      </p>
      {activeCount > 0 && (
        <button type="button" onClick={resetAll} className="hidden text-[13px] font-semibold text-brand-600 hover:underline sm:inline-flex">
          Clear all
        </button>
      )}
    </div>
  )

  return (
    <div>
      {/* Filters — desktop */}
      <div className="hidden space-y-4 rounded-token-xl border border-line bg-surface p-5 sm:p-6 lg:block">
        <ChipRow label="Duration" options={DUR_OPTIONS} value={dur} onChange={setDur} />
        <ChipRow label="Difficulty" options={DIFF_OPTIONS} value={diff} onChange={setDiff} />
        <ChipRow label="Region" options={REGION_OPTIONS} value={region} onChange={setRegion} />
      </div>

      {/* Filters — phone/iPad */}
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
            <button type="button" onClick={resetAll} className="text-[12px] font-bold text-brand-600 underline-offset-2 hover:underline">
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

      {/* Results header — phone/iPad */}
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
            <button type="button" onClick={() => scrollByCard(-1)} aria-label="Previous trek" className="grid h-10 w-10 place-items-center rounded-full border border-line bg-surface text-ink transition hover:border-brand-500/40 active:scale-95">
              <ChevronLeft size={18} />
            </button>
            <button type="button" onClick={() => scrollByCard(1)} aria-label="Next trek" className="grid h-10 w-10 place-items-center rounded-full border border-line bg-surface text-ink transition hover:border-brand-500/40 active:scale-95">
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
  )
}

function AppliedChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-brand-500/30 bg-brand-500/10 py-1 pl-3 pr-1 text-[12px] font-bold text-brand-700">
      {label}
      <button type="button" onClick={onRemove} aria-label={`Remove ${label} filter`} className="grid h-5 w-5 place-items-center rounded-full text-brand-600 hover:bg-brand-500/20">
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
    <article className="group relative flex h-full flex-col overflow-hidden rounded-token-xl border border-line bg-surface transition hover:-translate-y-1 hover:shadow-lift">
      <Link to={`/destinations/${dest.slug}`} aria-label={`${dest.name}, view trek`} className="absolute inset-0 z-10" />
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={photo(dest.slug, 800, 600)}
          alt={dest.name}
          width={800}
          height={600}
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

/* ───────────── Experiences you can book — the activities rail (keeps direct booking) ───────────── */
const ADVENTURE_SLUGS = [
  'grg-adventure-kayaking', 'the-last-resort', 'sunrise-paragliding',
  'the-cliff-nepal', 'highground-adventures', 'himalayan-single-track',
]

function Experiences() {
  useEffect(() => {
    if (window.location.hash === '#experiences') {
      document.getElementById('experiences')?.scrollIntoView({ behavior: 'instant' })
    }
  }, [])

  const picks = ADVENTURE_SLUGS.map((slug) => activities.find((a) => a.slug === slug)).filter(
    (a): a is Activity => Boolean(a),
  )
  return (
    <section id="experiences" className="scroll-mt-28 pb-14 pt-14 sm:pb-16 sm:pt-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="brass-rule mb-10" aria-hidden />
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
              className="group flex w-[84%] shrink-0 flex-col overflow-hidden rounded-token-xl border border-line bg-surface transition hover:-translate-y-0.5 hover:shadow-card sm:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-2rem)/3)] xl:w-[calc((100%-3rem)/4)]"
            >
              <Link to={`/activities#${act.slug}`} aria-label={`${act.name}, ${act.operator}`} className="relative block aspect-video overflow-hidden">
                <SmartImage src={act.image} alt={act.name} gradient={categoryGradient('Adventure')} className="h-full w-full" imgClassName="transition duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
                <h3 className="absolute inset-x-0 bottom-0 p-4 text-[17px] font-bold leading-tight text-white drop-shadow">{act.name}</h3>
              </Link>
              <div className="flex flex-1 flex-col p-4">
                <p className="text-[13px] font-bold text-ink">{act.operator}</p>
                <p className="mt-1 inline-flex items-center gap-1 text-xs text-muted"><MapPin size={13} /> {act.location}</p>
                <div className="mt-3 border-t border-line pt-3">
                  <BookingActions kind="activity" slug={act.slug} info={act} name={`${act.name}, ${act.operator}`} />
                </div>
              </div>
            </li>
          ))}
        </DiscoveryRail>
        <p className="mt-5 max-w-3xl text-[12px] leading-relaxed text-faint">
          Operator details are provider-published and were checked on 7 December 2026. You book and pay
          each operator directly. NepalBuddy takes no payment.
        </p>
      </div>
    </section>
  )
}
