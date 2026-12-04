import { Link } from 'react-router-dom'
import {
  ArrowRight, Map, FileText, HeartPulse, CalendarCheck, ClipboardList, Clock,
  TrendingUp, Gauge, Heart, Leaf, Sprout, Snowflake, CloudRain,
} from 'lucide-react'
import { byDurationBucket, getDestination } from '@/data/destinations'
import type { Destination } from '@/data/types'
import Explorer from '@/components/home/Explorer'
import HeroCarousel from '@/components/home/HeroCarousel'
import { DurbarSkyline } from '@/components/NepalMotifs'
import { photo } from '@/lib/images'
import { useWishlist } from '@/context/WishlistContext'

const RED = '#C85A2E'
const BLUE = '#003893'

export default function HomePage() {
  return (
    <div className="bg-[#f6f4ef] text-[#16213b]">
      <HeroCarousel />
      <TopTreks />
      <Explorer />
      <PlanYourTrip />
      <DurationPicker />
      <SeasonGuide />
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

function TopTreks() {
  const treks = TOP_TREK_SLUGS.map(getDestination).filter((d): d is Destination => Boolean(d))
  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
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
            <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-[#55607a]">
              The routes most people come for — each with the real days, altitude and daily budget,
              not a sales pitch. Tap the heart to save one for later.
            </p>
          </div>
          <Link
            to="/explore?cat=Treks"
            className="inline-flex items-center gap-1.5 text-[14px] font-bold text-[#16213b] hover:text-brand-500"
          >
            Browse all treks <ArrowRight size={16} />
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {treks.map((d) => (
            <TrekCard key={d.slug} dest={d} />
          ))}
        </div>
      </div>
    </section>
  )
}

function TrekCard({ dest }: { dest: Destination }) {
  const { isSaved, toggle } = useWishlist()
  const saved = isSaved(dest.slug)
  const cost =
    dest.costPerDayMin && dest.costPerDayMax
      ? `$${dest.costPerDayMin}–${dest.costPerDayMax}`
      : dest.costPerDayMin
        ? `$${dest.costPerDayMin}+`
        : null
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-3xl border border-[#e4e6ec] bg-white transition hover:-translate-y-1 hover:shadow-lift">
      {/* stretched link — the whole card navigates; the heart stays separate */}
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

      {/* key facts — all from real data */}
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
    <section className="py-14 sm:py-16">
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
    </section>
  )
}

/* ─────────────────────── How long do you have? ─────────────────────── */
function DurationPicker() {
  const buckets = [
    { key: 'weekend' as const, title: 'A weekend', sub: '1–3 days', color: RED },
    { key: 'week' as const, title: 'About a week', sub: '4–9 days', color: BLUE },
    { key: 'long' as const, title: 'Two weeks +', sub: 'The big ones', color: RED },
  ]
  return (
    <section className="py-4 pb-16 sm:pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] border border-[#e4e6ec] bg-white p-6 sm:p-10">
          <p className="mb-2 inline-flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.18em] text-[#003893]">
            <Clock size={13} /> Short on time?
          </p>
          <h2
            className="text-3xl font-extrabold leading-tight sm:text-4xl"
            style={{ fontFamily: 'Clash Display, Plus Jakarta Sans, sans-serif' }}
          >
            How long do you have?
          </h2>

          <div className="mt-7 grid gap-4 md:grid-cols-3">
            {buckets.map((b) => {
              const count = byDurationBucket(b.key).length
              return (
                <Link
                  key={b.key}
                  to="/explore"
                  className="group flex items-center justify-between rounded-2xl border border-[#e4e6ec] bg-[#f6f4ef] px-5 py-5 transition hover:border-transparent hover:shadow-md"
                  style={{ borderLeftWidth: 4, borderLeftColor: b.color }}
                >
                  <span>
                    <span className="block text-[18px] font-bold">{b.title}</span>
                    <span className="block text-[13px] text-[#55607a]">{b.sub}</span>
                  </span>
                  <span className="text-right">
                    <span className="block text-2xl font-extrabold" style={{ color: b.color }}>
                      {count}
                    </span>
                    <span className="text-[11px] font-semibold uppercase tracking-wide text-[#9aa3b8]">
                      ideas
                    </span>
                  </span>
                </Link>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}

/* ───────────────── When to go — season guide ───────────────── */
function SeasonGuide() {
  const seasons = [
    {
      name: 'Autumn',
      months: 'Oct – Nov',
      tag: 'Peak season',
      best: true,
      note: 'Clearest skies and stable weather — the top pick for Everest, Annapurna and the high passes.',
      icon: Leaf,
      color: RED,
    },
    {
      name: 'Spring',
      months: 'Mar – May',
      tag: 'Second peak',
      note: 'Rhododendrons in bloom and the best window for peak climbing. Warm, with some haze later on.',
      icon: Sprout,
      color: BLUE,
    },
    {
      name: 'Winter',
      months: 'Dec – Feb',
      tag: 'Quiet & clear',
      note: 'Cold nights, empty trails. Great for lower treks, valley towns and Bardia\'s tigers.',
      icon: Snowflake,
      color: '#16213b',
    },
    {
      name: 'Monsoon',
      months: 'Jun – Sep',
      tag: 'Low season',
      note: 'Rain on most trails — but the rain-shadow north (Mustang, Dolpo) stays dry, cheap and crowd-free.',
      icon: CloudRain,
      color: '#55607a',
    },
  ]
  return (
    <section className="relative overflow-hidden pb-20 sm:pb-28" id="when-to-go">
      <DurbarSkyline className="pointer-events-none absolute inset-x-0 bottom-0 z-0 hidden h-[150px] w-full select-none sm:block" />
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 inline-flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.18em] text-brand-500">
              <CalendarCheck size={13} /> When to go
            </p>
            <h2
              className="max-w-lg text-3xl font-extrabold leading-tight sm:text-4xl"
              style={{ fontFamily: 'Clash Display, Plus Jakarta Sans, sans-serif' }}
            >
              Don't pick a date. Pick a season.
            </h2>
            <p className="mt-2 max-w-md text-[15px] text-[#55607a]">
              The weather decides more than your calendar does. Here's what each season
              really looks like in Nepal.
            </p>
          </div>
          <Link
            to="/permits"
            className="inline-flex items-center gap-1.5 text-[14px] font-bold text-[#16213b] hover:text-brand-500"
          >
            Season & permit guide <ArrowRight size={16} />
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {seasons.map((s) => (
            <div
              key={s.name}
              className="relative overflow-hidden rounded-3xl border border-[#e4e6ec] bg-white p-6"
              style={{ borderTopWidth: 4, borderTopColor: s.color }}
            >
              {s.best && (
                <span className="absolute right-4 top-4 rounded-full bg-brand-500 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white">
                  Best overall
                </span>
              )}
              <span
                className="grid h-11 w-11 place-items-center rounded-2xl"
                style={{ background: `${s.color}15`, color: s.color }}
              >
                <s.icon size={22} />
              </span>
              <h3 className="mt-4 text-[19px] font-bold text-[#16213b]">{s.name}</h3>
              <p className="text-[13px] font-semibold text-[#55607a]">
                {s.months} · {s.tag}
              </p>
              <p className="mt-3 text-[13.5px] leading-relaxed text-[#55607a]">{s.note}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
