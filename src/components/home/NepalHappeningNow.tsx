import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, CalendarDays, MapPin } from 'lucide-react'
import SmartImage from '@/components/SmartImage'
import { CURATED_EVENTS, FESTIVALS, type Happening } from '@/data/events'
import { categoryGradient } from '@/lib/images'
import { cn } from '@/lib/utils'
import EventCalendarDialog from './EventCalendarDialog'

const calendar = [...FESTIVALS, ...CURATED_EVENTS].sort((a, b) => a.date.localeCompare(b.date))
const nepalDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kathmandu' })
const shortMonth = new Intl.DateTimeFormat('en-GB', { month: 'short', timeZone: 'UTC' })

function todayInNepal() {
  return nepalDate.format(new Date())
}

function countdown(event: Happening, today: string) {
  if ('tentative' in event && event.tentative) return 'Approx. date'
  // Parse both date-only strings at UTC midnight to subtract calendar days.
  const days = (Date.parse(event.date) - Date.parse(today)) / 86_400_000
  if (days === 0) return 'Today'
  if (days === 1) return 'Tomorrow'
  return `In ${days} days`
}

function EventCard({ event, today, onOpen }: { event: Happening; today: string; onOpen: () => void }) {
  const date = new Date(event.date)
  return (
    <li className="group relative flex min-h-[284px] w-[86%] shrink-0 snap-start flex-col justify-between gap-12 overflow-hidden rounded-token-xl bg-ink p-5 text-white only:w-full sm:w-[72%] md:w-auto md:p-4 lg:min-h-[316px] lg:p-6">
      <div className="absolute inset-0">
        <SmartImage
          src={event.image}
          alt=""
          gradient={categoryGradient('Heritage & Cities')}
          className="h-full"
          imgClassName="motion-safe:transition-all motion-safe:group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/20 to-transparent" />
      </div>
      <div className="relative flex items-start justify-between">
        <time dateTime={event.date} className="flex w-12 flex-col items-center rounded-xl bg-white py-2 font-bold leading-none shadow-sm">
          <span className="text-[11px] uppercase tracking-wider text-brand-600">{shortMonth.format(date)}</span>
          <span className="mt-1 text-xl leading-none text-ink">{date.getUTCDate()}</span>
        </time>
        <div className="flex flex-col items-end gap-1">
          <span className="rounded-full bg-black/60 px-3 py-1.5 text-xs font-bold backdrop-blur-sm">
            {countdown(event, today)}
          </span>
          {event.imageNote && <span className="rounded-full bg-black/70 px-2 py-1 text-[11px]">{event.imageNote}</span>}
        </div>
      </div>
      <div className="relative">
        <p className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-white/95">{event.subtitle}</p>
        <h3 className="pr-10 text-2xl font-bold leading-tight lg:text-[27px] lg:group-first:text-[34px]">{event.name}</h3>
        <p className="mt-2.5 flex items-center gap-1.5 pr-10 text-[13px] font-medium">
          <MapPin size={15} className="shrink-0" />
          {event.where}{'startTime' in event && ` · ${event.startTime}`}
        </p>
        <span className="absolute bottom-0 right-0 grid h-10 w-10 place-items-center rounded-full border border-white/50 bg-white/10 transition group-hover:bg-white group-hover:text-ink">
          <ArrowUpRight size={19} />
        </span>
      </div>
      <button
        type="button"
        aria-label={`View details for ${event.name}, ${date.getUTCDate()} ${shortMonth.format(date)}`}
        aria-haspopup="dialog"
        onClick={onOpen}
        className="absolute inset-0 rounded-token-xl focus-visible:outline-white focus-visible:-outline-offset-4"
      />
    </li>
  )
}

export default function NepalHappeningNow() {
  const [today, setToday] = useState(todayInNepal)
  const [view, setView] = useState<Happening | 'all' | null>(null)
  const rail = useRef<HTMLUListElement>(null)
  const [active, setActive] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setToday(todayInNepal()), 60_000)
    return () => clearInterval(id)
  }, [])

  const upcoming = calendar.filter(event => event.date >= today)
  const picks = upcoming.slice(0, 3)
  // Lead with the editorial pick unless something is on today or tomorrow.
  const feature = picks.findIndex(event => 'spotlight' in event && event.spotlight)
  if (feature > 0 && Date.parse(picks[0].date) - Date.parse(today) > 86_400_000) {
    picks.unshift(...picks.splice(feature, 1))
  }

  return (
    <section aria-labelledby="happening-heading" className="mx-auto grid max-w-7xl gap-y-4 px-4 pb-14 sm:px-6 sm:pb-16 md:grid-cols-[1fr_auto] md:items-end lg:px-8">
      <div>
        <p className="eyebrow-luxe mb-2">
          <CalendarDays size={15} /> {upcoming.some(event => 'venue' in event) ? 'Festivals & live music' : 'Festival calendar'}
        </p>
        <h2 id="happening-heading" className="h-luxe text-[32px] leading-tight text-ink sm:text-[40px]">
          Happening in Nepal
        </h2>
        <Link
          to="/culture"
          className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 transition hover:text-brand-700"
        >
          The customs behind the festivals <ArrowRight size={15} />
        </Link>
      </div>
      {picks.length > 0 && <ul
        ref={rail}
        aria-label="Upcoming events"
        onScroll={({ currentTarget }) => {
          const { scrollLeft, scrollWidth, clientWidth } = currentTarget
          if (scrollWidth <= clientWidth) return
          const progress = Math.max(0, Math.min(1, scrollLeft / (scrollWidth - clientWidth)))
          setActive(Math.round(progress * (picks.length - 1)))
        }}
        className={cn(
          'no-scrollbar -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto overscroll-x-none px-4 motion-safe:scroll-smooth sm:-mx-6 sm:scroll-px-6 sm:px-6 md:col-span-2 md:mx-0 md:grid md:gap-5 md:px-0',
          picks.length === 3 ? 'md:grid-cols-3 lg:grid-cols-[1.4fr_1fr_1fr]' : 'md:grid-cols-2',
        )}
      >
        {picks.map(event => (
          <EventCard key={event.name} event={event} today={today} onOpen={() => setView(event)} />
        ))}
      </ul>}
      <div className="flex items-center justify-between md:col-start-2 md:row-start-1">
        {picks.length > 1 && (
          <div className="flex md:hidden">
            {picks.map((event, i) => (
              <button
                key={event.name}
                type="button"
                aria-label={`Show ${event.name}`}
                aria-current={i === active}
                onClick={() => rail.current?.children[i]?.scrollIntoView({ block: 'nearest', inline: 'start' })}
                className="group grid h-11 w-8 place-items-center"
              >
                <span className="h-2 w-2 rounded-full bg-ink/25 transition-all group-aria-[current=true]:w-6 group-aria-[current=true]:bg-brand-500" />
              </button>
            ))}
          </div>
        )}
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={() => setView('all')}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-ink px-5 text-sm font-bold text-white transition hover:bg-brand-600 max-sm:px-4"
        >
          View full calendar <ArrowRight size={16} />
        </button>
      </div>
      {view && <EventCalendarDialog events={calendar} today={today} initialEvent={view === 'all' ? null : view} onClose={() => setView(null)} />}
    </section>
  )
}
