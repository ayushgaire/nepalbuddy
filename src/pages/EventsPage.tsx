import { useMemo, useState } from 'react'
import { CalendarPlus, ExternalLink, MapPin, Music, PartyPopper } from 'lucide-react'
import Seo from '@/components/Seo'
import SmartImage from '@/components/SmartImage'
import ReportError from '@/components/ReportError'
import { CURATED_EVENTS, EVENTS_CHECKED_ISO, FESTIVALS, eventLocation, eventSource, type Happening } from '@/data/events'
import { downloadEvent } from '@/lib/eventCalendar'
import { categoryGradient } from '@/lib/images'
import { cn } from '@/lib/utils'

/* What's on in Nepal: festivals and live music, month by month, from the same
   sourced lists the home page uses. Every card links to its source and can be
   added to the traveller's own calendar. */

type Kind = 'all' | 'festival' | 'music'

const nepalDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kathmandu' })
const monthFmt = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' })
const dayFmt = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' })
const checkedFmt = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

const isMusic = (e: Happening) => 'startTime' in e

function countdown(e: Happening, today: string) {
  if ('tentative' in e && e.tentative) return 'Approx. date'
  const days = Math.round((Date.parse(e.date) - Date.parse(today)) / 86_400_000)
  if (days === 0) return 'Today'
  if (days === 1) return 'Tomorrow'
  if (days < 0) return 'Past'
  return `In ${days} days`
}

export default function EventsPage() {
  const [kind, setKind] = useState<Kind>('all')
  const today = nepalDate.format(new Date())
  const upcoming = useMemo(
    () =>
      [...FESTIVALS, ...CURATED_EVENTS]
        .filter((e) => e.date >= today)
        .filter((e) => kind === 'all' || (kind === 'music' ? isMusic(e) : !isMusic(e)))
        .sort((a, b) => a.date.localeCompare(b.date)),
    [kind, today],
  )
  const months = useMemo(() => {
    const groups = new Map<string, Happening[]>()
    for (const e of upcoming) {
      const key = e.date.slice(0, 7)
      groups.set(key, [...(groups.get(key) ?? []), e])
    }
    return Array.from(groups.entries())
  }, [upcoming])

  return (
    <div className="bg-paper pb-16 pt-24 text-ink sm:pt-28">
      <Seo title="What’s on in Nepal" description="Festivals and live music across Nepal, month by month, each with its source and a one-tap add to your calendar." />
      <div className="container-px">
        <header className="max-w-3xl">
          <p className="eyebrow-luxe mb-3">
            <span lang="ne" className="font-deva text-[16px] normal-case tracking-normal">के छ?</span>
            <span aria-hidden className="h-3 w-px bg-brass-300/60" /> What’s on
          </p>
          <h1 className="h-luxe text-[40px] leading-[1.02] text-ink-900 sm:text-[56px]">Festivals and live music</h1>
        </header>

        <div role="group" aria-label="Show" className="mt-6 flex flex-wrap gap-2">
          {([
            ['all', 'Everything', null],
            ['festival', 'Festivals', PartyPopper],
            ['music', 'Live music', Music],
          ] as const).map(([k, label, Icon]) => (
            <button
              key={k}
              type="button"
              aria-pressed={kind === k}
              onClick={() => setKind(k)}
              className={cn(
                'inline-flex min-h-10 items-center gap-2 rounded-full border px-4 text-[13px] font-semibold transition',
                kind === k ? 'border-ink-900 bg-ink-900 text-white' : 'border-line bg-surface text-ink-700 hover:border-ink-300',
              )}
            >
              {Icon && <Icon size={15} aria-hidden />} {label}
            </button>
          ))}
        </div>

        {months.length === 0 && (
          <p className="mt-8 rounded-token-xl border border-line bg-surface p-6 text-muted">Nothing listed yet for this pick.</p>
        )}

        {months.map(([key, list]) => (
          <section key={key} className="mt-10" aria-labelledby={`m-${key}`}>
            <h2 id={`m-${key}`} className="h-luxe mb-4 text-[26px] text-ink-900">{monthFmt.format(new Date(`${key}-01`))}</h2>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((e) => {
                const src = eventSource(e)
                return (
                  <li key={`${e.date}-${e.name}`} className="flex flex-col overflow-hidden rounded-token-xl border border-line bg-surface">
                    <div className="relative">
                      <SmartImage src={e.image} alt="" gradient={categoryGradient('Heritage & Cities')} className="aspect-[16/9] w-full" />
                      <span className="absolute left-3 top-3 rounded-full bg-black/65 px-3 py-1 text-xs font-bold text-white backdrop-blur-sm">
                        {countdown(e, today)}
                      </span>
                      {e.imageNote && (
                        <span className="absolute right-3 top-3 rounded-full bg-black/65 px-2 py-1 text-[11px] text-white">{e.imageNote}</span>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col p-4">
                      <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-brand-600">
                        {isMusic(e) ? 'Live music' : 'Festival'} · {dayFmt.format(new Date(e.date))}
                        {'startTime' in e && ` · ${e.startTime}`}
                      </p>
                      <h3 className="mt-1 text-[19px] font-bold leading-tight text-ink-900">{e.name}</h3>
                      <p className="text-[13px] font-semibold text-muted">{e.subtitle}</p>
                      <p className="mt-2 flex items-start gap-1.5 text-[13px] text-muted">
                        <MapPin size={14} className="mt-0.5 shrink-0" aria-hidden /> {eventLocation(e)}
                      </p>
                      <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
                        <button type="button" onClick={() => downloadEvent(e)} className="btn-outline text-[13px]">
                          <CalendarPlus size={15} /> Add to calendar
                        </button>
                        <a href={src.url} target="_blank" rel="noopener noreferrer" className="btn-ghost text-[13px]">
                          {src.label} <ExternalLink size={14} />
                        </a>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          </section>
        ))}

        <p className="mt-10 text-[12px] text-faint">
          Festival dates follow the Nepali calendar and can shift by a day locally. Concert details are from each listing, checked{' '}
          {checkedFmt.format(new Date(EVENTS_CHECKED_ISO))}.
        </p>
        <ReportError context="What’s on" className="mt-3" />
      </div>
    </div>
  )
}
