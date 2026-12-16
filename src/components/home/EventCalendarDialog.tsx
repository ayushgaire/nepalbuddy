import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  ArrowLeft, CalendarDays, CalendarPlus, ChevronDown, ChevronRight, ExternalLink, MapPin, X,
} from 'lucide-react'
import SmartImage from '@/components/SmartImage'
import { eventLocation, eventSource, EVENTS_CHECKED_ISO, type Happening } from '@/data/events'
import { downloadEvent } from '@/lib/eventCalendar'
import { categoryGradient } from '@/lib/images'

const monthYear = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' })
const weekday = new Intl.DateTimeFormat('en-GB', { weekday: 'short', timeZone: 'UTC' })
const fullDate = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
})

// These photos carry the photographer's requested credit line.
const chaurasiaPhotos = new Map([
  ['/images/event-holi.jpg', 'Holi_festival_celebration_in_Kathmandu_2025-070A3187.jpg'],
  ['/images/pashupatinath-temple.jpg', 'Pashupatinath_Temple-2020.jpg'],
])

function EventDetails({ event }: { event: Happening }) {
  const [downloaded, setDownloaded] = useState(false)
  const concert = 'venue' in event
  const source = eventSource(event)
  const location = eventLocation(event)
  const commonsFile = chaurasiaPhotos.get(event.image)
  const date = new Date(event.date)
  const map = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(`${location}, Nepal`)

  return (
    <>
      <div className="relative -mt-[72px] flex min-h-56 flex-col justify-end bg-ink px-5 pb-5 pt-24 text-white sm:min-h-64 sm:px-6">
        <div className="absolute inset-0">
          <SmartImage src={event.image} alt="" gradient={categoryGradient('Heritage & Cities')} className="h-full" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/15 to-black/20" />
        </div>
        {event.imageNote && <span className="relative mb-2 self-start rounded-full bg-black/70 px-2 py-1 text-[11px]">{event.imageNote}</span>}
        <p className="relative text-xs font-bold uppercase tracking-widest">{event.subtitle}</p>
        <h3 id="calendar-title" tabIndex={-1} className="relative mt-1 text-3xl font-bold outline-none">{event.name}</h3>
      </div>
      <div className="px-5 pb-5 sm:px-6">
        <div className="flex items-center gap-3 border-b border-line py-4">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-600"><CalendarDays size={19} /></span>
          <div>
            <time dateTime={event.date} className="text-[15px] font-bold">{weekday.format(date)}, {fullDate.format(date)}</time>
            <p className="text-[13px] text-muted">
              {concert ? `Starts at ${event.startTime} Nepal time` : event.tentative ? 'Approximate date' : 'Festival day'}
            </p>
          </div>
        </div>
        <a href={map} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-3 py-4 hover:text-brand-600">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-600"><MapPin size={19} /></span>
          <span className="flex-1">
            <span className="block text-[15px] font-bold">{location}</span>
            <span className="text-[13px] text-muted">{concert ? 'Concert venue' : event.gatheringPlace ? 'Traditional gathering place' : 'Festival area'}</span>
          </span>
          <ExternalLink size={16} aria-label="Open in Google Maps" />
        </a>
        <p className="mb-5 text-[15px] leading-relaxed text-muted">{event.blurb}</p>
        <button
          type="button"
          onClick={() => {
            downloadEvent(event)
            setDownloaded(true)
          }}
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-brand-600 px-4 text-sm font-bold text-white transition hover:bg-brand-700"
        >
          <CalendarPlus size={18} /> Add to calendar
        </button>
        {downloaded && (
          <p role="status" className="mt-2 text-center text-[13px] text-muted">
            Open the .ics file in your calendar app to finish adding this event.
          </p>
        )}
        <p className="mt-4 text-[13px] leading-relaxed text-muted">
          {concert ? `Listing checked ${fullDate.format(Date.parse(EVENTS_CHECKED_ISO))}. ` : 'Check local schedules before you go. '}
          <a href={source.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-600 hover:underline">
            {concert ? 'View on' : 'Dates from'} <span className="whitespace-nowrap">{source.label} <ExternalLink size={13} className="inline" /></span>
          </a>
        </p>
        {commonsFile && (
          <p className="mt-3 text-xs leading-relaxed text-muted [&_a]:underline">
            <a href="https://bijaychaurasia.com/" target="_blank" rel="noopener noreferrer">Bijay Chaurasia Photography</a>,{' '}
            <a href={`https://commons.wikimedia.org/wiki/File:${commonsFile}`} target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>,{' '}
            <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>
          </p>
        )}
      </div>
    </>
  )
}

interface Dates {
  from: string
  to: string
}

const allDates = { from: '', to: '' }

function TravelDates({ dates, today, onChange }: { dates: Dates; today: string; onChange: (dates: Dates) => void }) {
  return (
    <div id="travel-dates" className="grid grid-cols-2 gap-2 pb-3 text-sm font-semibold">
      <label className="min-w-0">From
        <input
          type="date" min={today} value={dates.from}
          onChange={e => {
            const from = e.currentTarget.value
            onChange({ from, to: dates.to < from ? '' : dates.to })
          }}
          className="mt-1 block min-h-11 w-full min-w-0 rounded-xl border border-line bg-paper px-2 text-[13px]"
        />
      </label>
      <label className="min-w-0">To
        <input
          type="date" min={dates.from || today} value={dates.to}
          onChange={e => onChange({ ...dates, to: e.currentTarget.value })}
          className="mt-1 block min-h-11 w-full min-w-0 rounded-xl border border-line bg-paper px-2 text-[13px]"
        />
      </label>
    </div>
  )
}

function CalendarList({ events, onSelect }: { events: Happening[]; onSelect: (event: Happening, index: number) => void }) {
  return (
    <ul className="px-5 sm:px-6">
      {events.map((event, index) => {
        const date = new Date(event.date)
        const newMonth = events[index - 1]?.date.slice(0, 7) !== event.date.slice(0, 7)
        return (
          <li key={event.name}>
            {newMonth && (
              <h4 className="flex items-center gap-3 pb-1 pt-4 text-[13px] font-bold text-brand-600 after:h-px after:flex-1 after:bg-line">
                {monthYear.format(date)}
              </h4>
            )}
            <button
              type="button" onClick={() => onSelect(event, index)}
              className="flex w-full items-center gap-3 py-3 text-left hover:text-brand-600"
            >
              <time dateTime={event.date} className="w-8 shrink-0 text-center font-bold">
                <span className="block text-[11px] uppercase text-muted">{weekday.format(date)}</span>
                <span className="text-xl">{date.getUTCDate()}</span>
              </time>
              <SmartImage src={event.image} alt="" className="h-14 w-14 shrink-0 rounded-xl sm:h-16 sm:w-16" />
              <span className="flex-1">
                <span className="block font-bold">{event.name}</span>
                <span className="text-[13px] text-muted">
                  {event.where}{'startTime' in event ? ` · ${event.startTime}` : event.tentative && ' · Approx. date'}
                </span>
                {event.imageNote && <span className="block text-[11px] text-muted">{event.imageNote}</span>}
              </span>
              <ChevronRight size={18} className="shrink-0" />
            </button>
          </li>
        )
      })}
    </ul>
  )
}

export default function EventCalendarDialog({ events, today, initialEvent, onClose }: {
  events: Happening[]
  today: string
  initialEvent: Happening | null
  onClose: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [selected, setSelected] = useState(initialEvent)
  const listPosition = useRef({ scrollTop: 0, index: -1 })
  const [editing, setEditing] = useState(false)
  const [dates, setDates] = useState<Dates>(allDates)
  const filtered = events.filter(event => event.date >= dates.from && (!dates.to || event.date <= dates.to))
  const invalidDates = (dates.from && dates.from < today) || (dates.to && dates.to < (dates.from || today))
  const from = dates.from && fullDate.format(Date.parse(dates.from))
  const to = dates.to && fullDate.format(Date.parse(dates.to))

  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    dialog.current?.showModal()
    return () => { document.body.style.overflow = previous }
  }, [])

  // Return to the same calendar row after reading an event further down the list.
  useLayoutEffect(() => {
    const panel = dialog.current
    if (!panel?.open) return
    const { scrollTop, index } = listPosition.current
    panel.scrollTop = selected ? 0 : scrollTop
    const row = panel.querySelectorAll<HTMLButtonElement>('li button')[index]
    const target = row ?? panel.querySelector('h3')
    target?.focus({ preventScroll: true })
  }, [selected])

  function changeDates(next: Dates) {
    setDates(next)
    if (dialog.current) dialog.current.scrollTop = 0
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby="calendar-title"
      onClose={onClose}
      onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close() }}
      style={!selected && editing ? { marginTop: '5dvh' } : undefined}
      className="m-auto max-h-[90dvh] w-[calc(100%-1.5rem)] max-w-lg overscroll-contain rounded-token-xl bg-surface p-0 text-ink shadow-lift backdrop:bg-ink/60 backdrop:backdrop-blur-sm"
    >
      <div>
        <div className={`top-0 z-10 ${selected ? 'sticky px-4' : 'relative border-b border-line bg-surface px-5 sm:px-6 [@media(min-height:540px)]:sticky'}`}>
          <div className="flex h-[72px] items-center justify-between gap-2">
            {selected ? (
              <button type="button" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white/95 px-4 text-sm font-bold shadow-sm hover:text-brand-600" onClick={() => setSelected(null)}>
                <ArrowLeft size={16} /> Full calendar
              </button>
            ) : (
              <h3 id="calendar-title" tabIndex={-1} className="text-xl font-bold outline-none">Festivals &amp; events</h3>
            )}
            <button type="button" aria-label="Close calendar" onClick={() => dialog.current?.close()} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-paper shadow-sm hover:bg-brand-100">
              <X size={20} />
            </button>
          </div>
          {!selected && (
            <>
              <div className="-mt-1 mb-2 flex items-center justify-between gap-2 text-sm">
                <button
                  type="button"
                  aria-expanded={editing}
                  aria-controls={editing ? 'travel-dates' : undefined}
                  onClick={() => {
                    setEditing(!editing)
                    if (dialog.current) dialog.current.scrollTop = 0
                  }}
                  className="inline-flex min-h-11 items-center gap-2 font-bold text-brand-600"
                >
                  <CalendarDays size={16} /> Travel dates <ChevronDown size={16} className={editing ? 'rotate-180' : ''} />
                </button>
                {dates.from || dates.to ? (
                  <button type="button" className="min-h-11 font-semibold text-muted underline" onClick={() => changeDates(allDates)}>Clear dates</button>
                ) : (
                  <span className="text-muted">{events.length} {events.length === 1 ? 'event' : 'events'}</span>
                )}
              </div>
              {!editing && (dates.from || dates.to) && (
                <p className="pb-3 text-sm text-muted">
                  {from && to ? `${from} – ${to}` : from ? `From ${from}` : `Through ${to}`}
                </p>
              )}
              {editing && <TravelDates today={today} dates={dates} onChange={changeDates} />}
            </>
          )}
        </div>
        {selected ? <EventDetails event={selected} /> : invalidDates || !filtered.length ? (
          <p role="status" className="p-6 text-center text-sm text-muted">
            {invalidDates ? 'Choose a date from today onward and end on or after your start date.' : 'No events listed for these dates. Try a wider date range.'}
          </p>
        ) : (
          <CalendarList events={filtered} onSelect={(event, index) => {
            listPosition.current = { scrollTop: dialog.current?.scrollTop ?? 0, index }
            setSelected(event)
          }} />
        )}
        <a href="/images/CREDITS.md" target="_blank" rel="noopener noreferrer" className="mx-5 mb-4 inline-block py-2 text-xs text-muted underline sm:mx-6">Photo credits</a>
      </div>
    </dialog>
  )
}
