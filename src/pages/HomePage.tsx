import { Link } from 'react-router-dom'
import {
  ArrowRight, Map, CalendarCheck, FileText, HeartPulse, Clock, ArrowUpRight,
  Leaf, Sprout, Snowflake, CloudRain, Mountain, Award, MapPin, TrendingUp,
  Sparkles, Flame, Palette, Flag, Flower2, Link2, Crown, Swords, Lightbulb, Drama,
} from 'lucide-react'
import { mapped, byDurationBucket } from '@/data/destinations'
import Explorer from '@/components/home/Explorer'
import LiveStrip from '@/components/home/LiveStrip'
import PrayerGarland from '@/components/PrayerGarland'
import { DurbarSkyline } from '@/components/NepalMotifs'
import { localImage } from '@/lib/images'

const RED = '#E2571E'
const BLUE = '#003893'
const GREEN = '#2fa054'

export default function HomePage() {
  return (
    <div className="bg-[#f6f4ef] text-[#16213b]">
      <Hero />
      <div className="pb-4 sm:pb-8">
        <LiveStrip />
      </div>
      <Explorer />
      <FestivalCalendar />
      <KnowBeforeYouGo />
      <DurationPicker />
      <SeasonGuide />
    </div>
  )
}

/* ─────────────────────────── Hero (slim, light) ─────────────────────────── */
function Hero() {
  const stats = [
    { icon: MapPin, n: `${mapped.length}`, sup: '', l: 'places mapped — routes, permits & costs' },
    { icon: Mountain, n: '8', sup: '/14', l: 'of Earth’s highest peaks rise in Nepal' },
    { icon: Award, n: '4', sup: '', l: 'UNESCO World Heritage Sites' },
    { icon: TrendingUp, n: '8,849', sup: 'm', l: 'Everest — the highest point on Earth' },
  ]
  return (
    <section className="relative overflow-hidden pt-28 pb-10 sm:pt-32 sm:pb-14">
      {/* subtle flag-colour washes */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full opacity-[0.07] blur-3xl"
        style={{ background: RED }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full opacity-[0.06] blur-3xl"
        style={{ background: BLUE }}
      />

      {/* prayer-flag bunting strung right across the screen, in the empty
          band between the nav and the content — clears every element */}
      <PrayerGarland
        className="pointer-events-none absolute inset-x-0 top-[4.25rem] z-20 h-auto w-full max-h-[3.25rem] select-none"
        count={42}
        from={{ x: 20, y: 10 }}
        to={{ x: 1980, y: 10 }}
        sag={8}
        viewBox="0 0 2000 60"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
          {/* ── left: copy ── */}
          <div>
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#e4e6ec] bg-white px-3.5 py-1.5 text-[12px] font-bold uppercase tracking-[0.15em] text-[#E2571E]">
              <Map size={13} /> Map-first trip planner
            </p>
            <h1
              className="text-balance text-5xl font-extrabold leading-[1.0] sm:text-6xl xl:text-7xl"
              style={{ fontFamily: 'Clash Display, Plus Jakarta Sans, sans-serif' }}
            >
              Nepal is <span style={{ color: RED }}>waiting</span>.
            </h1>
            <p className="mt-5 max-w-xl text-[16px] leading-relaxed text-[#55607a]">
              Plan your whole trip at{' '}
              <span className="font-bold text-[#16213b]">
                Nepal<span style={{ color: RED }}>Buddy</span>
              </span>{' '}
              — where to go, what's{' '}
              <span className="font-semibold text-[#16213b]">nearby</span> and what you'll{' '}
              <span className="font-semibold text-[#16213b]">need</span>, in one place.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href="#explore-map"
                className="inline-flex items-center gap-2 rounded-full bg-[#E2571E] px-6 py-3.5 text-[15px] font-bold text-white shadow-sm transition hover:brightness-105"
              >
                Open the map <ArrowRight size={17} />
              </a>
              <Link
                to="/plan"
                className="inline-flex items-center gap-2 rounded-full border border-[#16213b]/15 bg-white px-6 py-3.5 text-[15px] font-bold text-[#16213b] transition hover:border-[#16213b]/40"
              >
                Build a trip
              </Link>
            </div>
          </div>

          {/* ── right: hero photo ── */}
          <div className="relative mt-2 lg:mt-0">
            <div className="overflow-hidden rounded-[2rem] shadow-lift ring-1 ring-black/5">
              <img
                src={localImage('swayambhunath')}
                alt="Swayambhunath Stupa overlooking Kathmandu"
                className="h-[21rem] w-full object-cover sm:h-[25rem]"
              />
            </div>
            <p className="mt-3 flex items-center gap-2 pl-1 text-[12.5px] font-semibold text-[#55607a]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#E2571E]" />
              Swayambhunath Stupa · Kathmandu Valley
            </p>
          </div>
        </div>

        {/* ── facts strip — verifiable, real numbers ── */}
        <div className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {stats.map((s) => (
            <div
              key={s.l}
              className="group rounded-2xl border border-[#e4e6ec] bg-white/70 p-4 backdrop-blur-sm transition hover:border-[#E2571E]/40 hover:bg-white"
            >
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#E2571E]/10 text-[#E2571E]">
                <s.icon size={18} />
              </span>
              <p className="mt-3 text-[28px] font-extrabold leading-none tracking-tight text-[#16213b]">
                {s.n}
                {s.sup && <span className="ml-0.5 align-top text-sm font-bold text-[#E2571E]">{s.sup}</span>}
              </p>
              <p className="mt-1.5 text-[12.5px] leading-snug text-[#55607a]">{s.l}</p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[11px] text-[#9aa3b8]">
          Sources: UNESCO World Heritage Centre · survey of Nepal &amp; the 8,000 m peaks. Live weather, forex
          &amp; alerts update below.
        </p>
      </div>
    </section>
  )
}

/* ───────────── Nepal through the year — real festival calendar ───────────── */
function FestivalCalendar() {
  // Major festivals, ordered through the year. Nepal's festivals follow the
  // lunar calendar, so exact dates shift — the months given are the usual ones.
  const festivals = [
    { month: 'Feb', season: 'Winter', color: BLUE, icon: Sparkles, name: 'Losar',
      blurb: 'Sherpa, Tamang & Tibetan New Year, welcomed with masked dances and monastery rituals.',
      where: 'Boudhanath & the Himalaya' },
    { month: 'Feb–Mar', season: 'Spring', color: GREEN, icon: Flame, name: 'Maha Shivaratri',
      blurb: 'Sadhus and pilgrims from across South Asia gather through the night for Lord Shiva.',
      where: 'Pashupatinath' },
    { month: 'March', season: 'Spring', color: GREEN, icon: Palette, name: 'Holi',
      blurb: 'The festival of colours — streets, water balloons and coloured powder everywhere.',
      where: 'Nationwide' },
    { month: 'April', season: 'Spring', color: GREEN, icon: Flag, name: 'Bisket Jatra',
      blurb: 'The Nepali New Year rung in by hauling giant wooden chariots through the old town.',
      where: 'Bhaktapur' },
    { month: 'May', season: 'Spring', color: GREEN, icon: Flower2, name: 'Buddha Jayanti',
      blurb: "Buddha's birth, enlightenment and passing, all marked on the full-moon day.",
      where: 'Lumbini & Swayambhunath' },
    { month: 'August', season: 'Monsoon', color: '#1f74b8', icon: Link2, name: 'Janai Purnima',
      blurb: 'The sacred-thread day, tied to a high pilgrimage up to the Gosaikunda lakes.',
      where: 'Kathmandu Valley' },
    { month: 'September', season: 'Autumn', color: RED, icon: Crown, name: 'Indra Jatra',
      blurb: 'Eight days of masked dances as the living goddess Kumari rides her chariot.',
      where: 'Kathmandu Durbar Square' },
    { month: 'Sep–Oct', season: 'Autumn', color: RED, icon: Swords, name: 'Dashain',
      blurb: "Nepal's biggest festival — fifteen days for Durga's victory, tika, and family.",
      where: 'Nationwide' },
    { month: 'Oct–Nov', season: 'Autumn', color: RED, icon: Lightbulb, name: 'Tihar',
      blurb: 'The five-day festival of lights honouring Laxmi — and even crows, dogs and cows.',
      where: 'Nationwide' },
    { month: 'Oct–Nov', season: 'Autumn', color: RED, icon: Drama, name: 'Mani Rimdu',
      blurb: 'Sherpa monks perform nineteen days of masked dances high in the Khumbu.',
      where: 'Tengboche, Everest region' },
  ]
  return (
    <section className="relative overflow-hidden py-14 sm:py-20">
      {/* soft terracotta wash to warm the band */}
      <div
        aria-hidden
        className="pointer-events-none absolute -left-24 top-0 h-72 w-72 rounded-full opacity-[0.06] blur-3xl"
        style={{ background: RED }}
      />
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-[12px] font-bold uppercase tracking-[0.18em] text-[#E2571E]">
              Culture &amp; timing
            </p>
            <h2
              className="max-w-xl text-3xl font-extrabold leading-tight sm:text-4xl"
              style={{ fontFamily: 'Clash Display, Plus Jakarta Sans, sans-serif' }}
            >
              Nepal through the year
            </h2>
            <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-[#55607a]">
              Half the reason to pick a month is the festival you'll land in. Here are the ones
              worth planning around — then match them to the weather in the season guide.
            </p>
          </div>
          <a
            href="#when-to-go"
            className="inline-flex items-center gap-1.5 text-[14px] font-bold text-[#16213b] hover:text-[#E2571E]"
          >
            See the season guide <ArrowRight size={16} />
          </a>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {festivals.map((f) => (
            <div
              key={f.name}
              className="group flex flex-col rounded-2xl border border-[#e4e6ec] bg-white p-4 transition hover:-translate-y-0.5 hover:border-[#E2571E]/40 hover:shadow-lift"
            >
              <div className="flex items-center justify-between">
                <span
                  className="rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide"
                  style={{ background: `${f.color}15`, color: f.color }}
                >
                  {f.month}
                </span>
                <span
                  className="grid h-8 w-8 place-items-center rounded-lg transition"
                  style={{ background: `${f.color}12`, color: f.color }}
                >
                  <f.icon size={16} />
                </span>
              </div>
              <h3 className="mt-3 text-[15px] font-extrabold leading-tight text-[#16213b]">{f.name}</h3>
              <p className="mt-1.5 text-[12.5px] leading-snug text-[#55607a]">{f.blurb}</p>
              <p className="mt-auto flex items-center gap-1 pt-3 text-[11px] font-semibold text-[#9aa3b8]">
                <MapPin size={11} /> {f.where}
              </p>
            </div>
          ))}
        </div>

        <p className="mt-4 text-[11px] text-[#9aa3b8]">
          Most of these follow Nepal's lunar calendar, so the exact dates shift each year — the
          months shown are the usual ones. Always confirm the current year's dates before you book.
        </p>
      </div>
    </section>
  )
}

/* ─────────────── Know before you go — the real Nepal questions ─────────────── */
function KnowBeforeYouGo() {
  const cards = [
    {
      icon: CalendarCheck,
      color: RED,
      title: 'Best season to go',
      body: 'Clear mountain views land in spring and autumn. We tag every place with when it\'s actually worth the trip.',
    },
    {
      icon: FileText,
      color: BLUE,
      title: 'Permits, sorted',
      body: 'National park tickets, restricted-area permits, the TIMS/TREK card — what each trek needs and where to get it.',
    },
    {
      icon: HeartPulse,
      color: RED,
      title: 'Altitude & safety',
      body: 'High passes are no joke. Acclimatisation, warning signs and emergency numbers, before you need them.',
    },
  ]
  return (
    <section className="py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-[12px] font-bold uppercase tracking-[0.18em] text-[#E2571E]">
              Know before you go
            </p>
            <h2
              className="max-w-lg text-3xl font-extrabold leading-tight sm:text-4xl"
              style={{ fontFamily: 'Clash Display, Plus Jakarta Sans, sans-serif' }}
            >
              The three things first-timers get wrong
            </h2>
          </div>
          <Link
            to="/permits"
            className="inline-flex items-center gap-1.5 text-[14px] font-bold text-[#16213b] hover:text-[#E2571E]"
          >
            Traveller info <ArrowRight size={16} />
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {cards.map((c) => (
            <Link
              key={c.title}
              to="/permits"
              className="group rounded-3xl border border-[#e4e6ec] bg-white p-6 transition hover:-translate-y-1 hover:shadow-lg"
            >
              <span
                className="grid h-12 w-12 place-items-center rounded-2xl"
                style={{ background: `${c.color}15`, color: c.color }}
              >
                <c.icon size={24} />
              </span>
              <h3 className="mt-5 flex items-center gap-1.5 text-[18px] font-bold">
                {c.title}
                <ArrowUpRight
                  size={17}
                  className="text-[#9aa3b8] opacity-0 transition group-hover:opacity-100"
                />
              </h3>
              <p className="mt-2 text-[14px] leading-relaxed text-[#55607a]">{c.body}</p>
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
    <section className="py-4 pb-16 sm:pb-24">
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

/* ───────────────── When to go — season guide (replaces a fixed date) ───────────────── */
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
      {/* Durbar Square temple skyline grounding the section */}
      <DurbarSkyline className="pointer-events-none absolute inset-x-0 bottom-0 z-0 hidden h-[150px] w-full select-none sm:block" />
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 inline-flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.18em] text-[#E2571E]">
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
            className="inline-flex items-center gap-1.5 text-[14px] font-bold text-[#16213b] hover:text-[#E2571E]"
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
                <span className="absolute right-4 top-4 rounded-full bg-[#E2571E] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white">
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
