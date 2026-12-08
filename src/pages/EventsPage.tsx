import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CalendarDays, MapPin, Info, ArrowRight, ExternalLink, Megaphone, AlertCircle,
  Compass, Landmark, Bird, UtensilsCrossed, Waves,
} from 'lucide-react'
import {
  events, EVENTS_LAST_UPDATED, EVENTS_SOURCE_OF_TRUTH, type NepalEvent, type EventInterest,
} from '@/data/events'
import {
  upcomingEvents, byInterest, monthShort, dayNum, formatRange, countdownLabel,
  isSoon, CATEGORY_COLOR, INTEREST_LABEL,
} from '@/lib/events'
import Seo from '@/components/Seo'

const SUBMIT_EMAIL = 'team@codyza.com'
const submitHref =
  `mailto:${SUBMIT_EMAIL}?subject=${encodeURIComponent('Event submission — NepalBuddy')}` +
  `&body=${encodeURIComponent(
    'Event name:\nDates:\nLocation / venue:\nWhat it is (1–2 lines):\nOfficial link / ticket page:\nOrganiser & contact:\n',
  )}`
const reportHref = (ev?: NepalEvent) =>
  `mailto:${SUBMIT_EMAIL}?subject=${encodeURIComponent(
    `Date correction — ${ev ? ev.name : 'NepalBuddy events'}`,
  )}&body=${encodeURIComponent(
    `Which event: ${ev ? ev.name : ''}\nWhat looks wrong:\nThe correct date & your source:\n`,
  )}`

const fmtReviewed = new Date(EVENTS_LAST_UPDATED).toLocaleDateString('en-GB', {
  day: 'numeric', month: 'long', year: 'numeric',
})

export default function EventsPage() {
  const [interest, setInterest] = useState<EventInterest | 'all'>('all')

  const upcoming = useMemo(() => upcomingEvents(), [])
  const filtered = useMemo(() => byInterest(upcoming, interest), [upcoming, interest])

  // Only offer filter chips for interests that actually have an upcoming event.
  const interestsPresent = useMemo(() => {
    const set = new Set<EventInterest>()
    upcoming.forEach((e) => e.interests.forEach((i) => set.add(i)))
    return (Object.keys(INTEREST_LABEL) as EventInterest[]).filter((i) => set.has(i))
  }, [upcoming])

  return (
    <div className="min-h-screen bg-[#f6f4ef] pt-16 text-[#16213b]">
      <Seo
        title="What's Happening in Nepal — festivals & events"
        description="A living calendar of Nepal's festivals and cultural events — real dates, sources, and the honest caveats, so you can plan a trip around Dashain, Tihar, Holi, Losar and more."
        path="/events"
      />

      {/* ── Header ───────────────────────────────────────── */}
      <div className="border-b border-[#e4e6ec] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
          <p className="mb-2 inline-flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.18em] text-brand-500">
            <CalendarDays size={14} /> Festivals &amp; events
          </p>
          <h1
            className="max-w-3xl text-3xl font-extrabold leading-tight sm:text-5xl"
            style={{ fontFamily: 'Clash Display, Plus Jakarta Sans, sans-serif' }}
          >
            What’s happening in Nepal
          </h1>
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[#55607a]">
            Nepal keeps a festival almost every month — new years, full-moon pilgrimages, colour
            fights and the long family holidays that bring the whole country to a stop. Here’s what’s
            coming up, so you can plan a trip around it.
          </p>

          {/* Honesty note — the make-or-break of a dates page */}
          <div className="mt-6 flex max-w-2xl items-start gap-3 rounded-2xl border border-[#e4e6ec] bg-[#faf8f5] p-4">
            <Info size={18} className="mt-0.5 shrink-0 text-brand-500" />
            <p className="text-[13px] leading-relaxed text-[#55607a]">
              Most Nepali festivals follow the lunar calendar and shift each year. These dates are
              cross-referenced estimates, not yet the government’s binding notice —{' '}
              <span className="font-semibold text-[#16213b]">always reconfirm before you book.</span>{' '}
              Reviewed {fmtReviewed}.{' '}
              <a
                href={EVENTS_SOURCE_OF_TRUTH.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-brand-600 underline-offset-2 hover:underline"
              >
                How official dates are set
              </a>
              .
            </p>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-9 sm:px-6 lg:px-8 lg:py-12">
        {/* ── Interest filter ──────────────────────────── */}
        {interestsPresent.length > 0 && (
          <div className="mb-7 flex flex-wrap items-center gap-2">
            <span className="mr-1 text-[12px] font-bold uppercase tracking-wide text-[#9aa3b8]">Show</span>
            <FilterChip label="All" on={interest === 'all'} onClick={() => setInterest('all')} />
            {interestsPresent.map((i) => (
              <FilterChip
                key={i}
                label={INTEREST_LABEL[i]}
                on={interest === i}
                onClick={() => setInterest(i)}
              />
            ))}
          </div>
        )}

        {/* ── Agenda ───────────────────────────────────── */}
        {filtered.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#d7d4cc] bg-white p-10 text-center">
            <p className="text-[15px] font-semibold text-[#16213b]">
              No upcoming festivals match that interest.
            </p>
            <button
              onClick={() => setInterest('all')}
              className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-brand-500 px-4 py-2 text-[13px] font-bold text-white transition hover:bg-brand-600"
            >
              Show everything
            </button>
          </div>
        ) : (
          <ul className="grid gap-4 lg:grid-cols-2">
            {filtered.map((ev) => (
              <li key={ev.slug}>
                <EventRow ev={ev} />
              </li>
            ))}
          </ul>
        )}

        <p className="mt-6 text-[12px] leading-relaxed text-[#9aa3b8]">
          Past festivals drop off this list automatically. Showing {filtered.length} upcoming{' '}
          {filtered.length === 1 ? 'festival' : 'festivals'}. Spot something off?{' '}
          <a href={reportHref()} className="font-semibold text-[#55607a] underline-offset-2 hover:text-brand-600 hover:underline">
            Report a wrong date
          </a>
          .
        </p>

        {/* ── Organiser submission ─────────────────────── */}
        <div className="mt-10 overflow-hidden rounded-3xl border border-[#e4e6ec] bg-white">
          <div className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div className="max-w-xl">
              <p className="mb-1.5 inline-flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.18em] text-brand-500">
                <Megaphone size={14} /> Organisers
              </p>
              <h2 className="text-xl font-extrabold sm:text-2xl" style={{ fontFamily: 'Clash Display, Plus Jakarta Sans, sans-serif' }}>
                Running an event in Nepal?
              </h2>
              <p className="mt-2 text-[14px] leading-relaxed text-[#55607a]">
                Concerts, expos, races, food fairs — send us the details and official link. We verify
                each one before it goes up, with a credit back to you.
              </p>
            </div>
            <a
              href={submitHref}
              className="btn-primary shrink-0 self-start px-5 py-2.5 text-sm sm:self-auto"
            >
              List your event <ArrowRight size={16} />
            </a>
          </div>
        </div>

        {/* ── Discover by interest → real inventory ────── */}
        <div className="mt-12">
          <p className="mb-2 inline-flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.18em] text-brand-500">
            <Compass size={13} /> Discover by interest
          </p>
          <h2 className="text-2xl font-extrabold sm:text-3xl" style={{ fontFamily: 'Clash Display, Plus Jakarta Sans, sans-serif' }}>
            Between the festivals
          </h2>
          <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-[#55607a]">
            Whatever you’re into, there’s something on any day of the year.
          </p>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
            {DISCOVER.map((d) => (
              <Link
                key={d.label}
                to={d.to}
                className="group flex flex-col rounded-3xl border border-[#e4e6ec] bg-white p-4 transition hover:-translate-y-1 hover:shadow-lift sm:p-5"
              >
                <span
                  className="grid h-11 w-11 place-items-center rounded-2xl"
                  style={{ background: `${d.color}14`, color: d.color }}
                >
                  <d.icon size={21} />
                </span>
                <h3 className="mt-4 text-[15px] font-bold leading-tight">{d.label}</h3>
                <p className="mt-1 flex-1 text-[12.5px] leading-relaxed text-[#55607a]">{d.body}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-[12px] font-bold text-brand-500">
                  Explore <ArrowRight size={13} className="transition group-hover:translate-x-0.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ── Agenda row ────────────────────────────────────── */
function EventRow({ ev }: { ev: NepalEvent }) {
  const color = CATEGORY_COLOR[ev.category]
  const soon = isSoon(ev)
  return (
    <article
      className="flex h-full gap-4 rounded-3xl border bg-white p-4 transition hover:shadow-card sm:p-5"
      style={{ borderColor: soon ? `${color}55` : '#e4e6ec' }}
    >
      {/* date block */}
      <div
        className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl"
        style={{ background: `${color}14`, color }}
      >
        <span className="text-[11px] font-bold uppercase tracking-wide">{monthShort(ev)}</span>
        <span className="text-2xl font-extrabold leading-none tabular-nums">{dayNum(ev)}</span>
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
            style={{ background: `${color}14`, color }}
          >
            {ev.category}
          </span>
          {soon && (
            <span className="rounded-full bg-brand-500 px-2.5 py-0.5 text-[11px] font-bold text-white">
              {countdownLabel(ev)}
            </span>
          )}
        </div>

        <h3 className="mt-2 text-[17px] font-extrabold leading-tight">{ev.name}</h3>
        <p className="mt-1 flex items-center gap-1.5 text-[12.5px] font-semibold text-[#55607a]">
          <CalendarDays size={13} className="shrink-0 text-[#9aa3b8]" /> {formatRange(ev)}
          <span className="mx-1 text-[#d7d4cc]">·</span>
          <MapPin size={13} className="shrink-0 text-[#9aa3b8]" /> <span className="truncate">{ev.location}</span>
        </p>
        <p className="mt-2 text-[13.5px] leading-relaxed text-[#55607a]">{ev.summary}</p>

        {ev.dateNote && (
          <p className="mt-2 flex items-start gap-1.5 text-[12px] leading-relaxed text-[#8a93a8]">
            <Info size={12} className="mt-[3px] shrink-0" /> {ev.dateNote}
          </p>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-[#f0eee8] pt-3">
          <span
            className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold"
            style={{ borderColor: '#e4e6ec', color: ev.confidence === 'approx' ? '#b45309' : '#8a93a8' }}
            title={
              ev.confidence === 'approx'
                ? 'Sources differ or only a window is known — confirm the exact date.'
                : 'Widely agreed across calendars, but not yet the government’s binding notice.'
            }
          >
            <AlertCircle size={11} />
            {ev.confidence === 'approx' ? 'Approx — check notice' : 'Estimated date'}
          </span>
          {ev.sources.map((s) => (
            <a
              key={s.url}
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#9aa3b8] underline-offset-2 hover:text-brand-600 hover:underline"
            >
              {s.label} <ExternalLink size={10} />
            </a>
          ))}
        </div>
      </div>
    </article>
  )
}

function FilterChip({ label, on, onClick }: { label: string; on: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={
        on
          ? 'rounded-full bg-brand-500 px-3.5 py-1.5 text-[13px] font-bold text-white'
          : 'rounded-full border border-[#e4e6ec] bg-white px-3.5 py-1.5 text-[13px] font-semibold text-[#55607a] transition hover:border-brand-500/40 hover:text-[#16213b]'
      }
    >
      {label}
    </button>
  )
}

/* Discover-by-interest → real catalogue surfaces (no invented inventory). */
const DISCOVER: { label: string; body: string; to: string; icon: typeof Compass; color: string }[] = [
  { label: 'Adventure & sport', body: 'Rafting, bungy, paragliding, biking.', to: '/activities', icon: Compass, color: '#047857' },
  { label: 'Temples & heritage', body: 'UNESCO squares, stupas, pilgrimage.', to: '/explore?cat=Religious%20Sites', icon: Landmark, color: '#7C3AED' },
  { label: 'Wildlife & safari', body: 'Chitwan, Bardiya, Koshi Tappu.', to: '/explore?cat=Wildlife%20%26%20Safari', icon: Bird, color: '#003893' },
  { label: 'Food & cooking', body: 'Market walks and Nepali cooking classes.', to: '/activities#socialtours-cook-like-a-local', icon: UtensilsCrossed, color: '#BE123C' },
  { label: 'Lakes & nature', body: 'Phewa, Rara and the valley viewpoints.', to: '/explore?cat=Lakes', icon: Waves, color: '#C85A2E' },
]
