import { useEffect, useMemo, useState } from 'react'
import { CalendarDays, MapPin, ExternalLink, Music, Building2, Sparkles } from 'lucide-react'
import { Verified } from '@/components/trust/TrustChips'
import {
  FESTIVALS, CURATED_EVENTS, EVENTS_CHECKED_ISO, FESTIVAL_SOURCE,
  type Festival, type CuratedEvent, type EventKind,
} from '@/data/events'

/* ── What's happening in Nepal now ──
   Replaces the old "Beyond the peaks" rail with the non-mountain side of a visit:
   the living cultural calendar and real events people can go to.

   Honesty (the site's whole point):
   - Festival dates are published but most follow the lunar calendar, so they
     shift a little each year — the footer says so and links a source. Countdowns
     are computed live from the clock, never invented.
   - Curated events rot, so each links to where it was found and the set is
     stamped "checked on <date> — confirm with the source". Nothing is faked;
     when research found no verifiable concert for a slot, none is shown. */

const DAY_MS = 86_400_000
const REFRESH_MS = 60_000

/** Whole days from `now` to an ISO date, by calendar day (ignores time of day). */
function daysUntil(iso: string, now: Date): number {
  const d = new Date(iso + 'T00:00:00')
  if (Number.isNaN(d.getTime())) return Number.NaN
  const target = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())
  return Math.round((target - today) / DAY_MS)
}

function countdown(days: number): string {
  if (Number.isNaN(days)) return ''
  if (days <= 0) return 'today'
  if (days === 1) return 'tomorrow'
  if (days <= 10) return `in ${days} days`
  if (days <= 31) return `in ${Math.round(days / 7)} weeks`
  const months = Math.round(days / 30)
  return months <= 1 ? 'in about a month' : `in ~${months} months`
}

function fmtDate(iso: string): string {
  const d = new Date(iso + 'T00:00:00')
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

/** A clock that re-renders once a minute so countdowns stay honest over time. */
function useNow(): Date {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), REFRESH_MS)
    return () => clearInterval(id)
  }, [])
  return now
}

const KIND_ICON: Record<EventKind, typeof Music> = {
  Concert: Music,
  Expo: Building2,
  Theatre: Sparkles,
}

export default function NepalHappeningNow() {
  const now = useNow()

  const festivals = useMemo<Array<Festival & { days: number }>>(() => {
    return FESTIVALS
      .map((f) => ({ ...f, days: daysUntil(f.date, now) }))
      .filter((f) => !Number.isNaN(f.days) && f.days >= 0)
      .sort((a, b) => a.days - b.days)
      .slice(0, 6)
  }, [now])

  const events = useMemo<CuratedEvent[]>(() => {
    return CURATED_EVENTS
      .filter((e) => {
        const d = daysUntil(e.date, now)
        return !Number.isNaN(d) && d >= 0
      })
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(0, 5)
  }, [now])

  return (
    <section aria-labelledby="happening-heading" className="pb-14 sm:pb-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <p className="mb-1.5 inline-flex items-center gap-2 text-[13px] font-semibold text-brand-600">
            <Sparkles size={14} /> Beyond the mountains
          </p>
          <h2
            id="happening-heading"
            className="max-w-xl text-[26px] font-bold leading-tight text-ink sm:text-[32px]"
            style={{ fontFamily: 'Clash Display, Plus Jakarta Sans, sans-serif' }}
          >
            What’s happening in Nepal now
          </h2>
          <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-muted">
            The living calendar — festivals counting down from today, and real events
            you can actually turn up to.
          </p>
        </div>

        <div className="grid gap-5 lg:grid-cols-5 lg:gap-6">
          {/* Festival calendar — live countdowns */}
          <div className="rounded-token-xl border border-line bg-surface p-5 sm:p-6 lg:col-span-2">
            <div className="mb-4 flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-token-lg bg-brand-500/12 text-brand-600">
                <CalendarDays size={17} />
              </span>
              <h3 className="text-[16px] font-bold text-ink">Festival calendar</h3>
            </div>

            {festivals.length === 0 ? (
              <p className="text-[13.5px] leading-relaxed text-muted">
                No upcoming festival dates confirmed yet — check back after the next
                official calendar notice.
              </p>
            ) : (
              <ul className="space-y-1">
                {festivals.map((f, idx) => (
                  <li
                    key={f.name}
                    className={
                      'flex items-start justify-between gap-3 py-3' +
                      (idx > 0 ? ' border-t border-line' : '')
                    }
                  >
                    <div className="min-w-0">
                      <p className="text-[14.5px] font-bold leading-tight text-ink">{f.name}</p>
                      <p className="mt-0.5 text-[12.5px] leading-snug text-muted">{f.blurb}</p>
                      <p className="mt-1 inline-flex items-center gap-1 text-[11.5px] text-faint">
                        <MapPin size={11} /> {f.where}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <span className="block rounded-full bg-brand-500/10 px-2.5 py-1 text-[11.5px] font-bold tabular-nums text-brand-700">
                        {countdown(f.days)}
                      </span>
                      <span className="mt-1 block text-[11px] text-faint">
                        {fmtDate(f.date)}
                        {f.lunar ? ' · approx.' : ''}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Curated events — real, dated, sourced */}
          <div className="lg:col-span-3">
            <div className="mb-4 flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-token-lg bg-brand-500/12 text-brand-600">
                <Music size={17} />
              </span>
              <h3 className="text-[16px] font-bold text-ink">Concerts &amp; events</h3>
            </div>

            {events.length === 0 ? (
              <div className="rounded-token-xl border border-dashed border-[#d7d4cc] bg-surface p-6 text-[13.5px] leading-relaxed text-muted">
                Nothing verified on the calendar right now. We only list events we can
                point you to a source for — so this stays empty rather than inventing one.
              </div>
            ) : (
              <ul className="grid gap-3 sm:grid-cols-2">
                {events.map((e) => {
                  const Icon = KIND_ICON[e.kind]
                  const days = daysUntil(e.date, now)
                  return (
                    <li
                      key={e.name}
                      className="flex flex-col rounded-token-xl border border-line bg-surface p-4 transition hover:-translate-y-0.5 hover:shadow-lift"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-ink/5 px-2.5 py-1 text-[11px] font-bold text-ink">
                          <Icon size={12} className="text-brand-600" /> {e.kind}
                        </span>
                        <span className="text-[11.5px] font-semibold tabular-nums text-brand-700">
                          {countdown(days)}
                        </span>
                      </div>
                      <h4 className="mt-2.5 text-[15px] font-bold leading-tight text-ink">{e.name}</h4>
                      <p className="mt-1 flex-1 text-[12.5px] leading-relaxed text-muted">{e.blurb}</p>
                      <p className="mt-2 text-[12px] font-semibold text-ink">{e.dateLabel}</p>
                      <p className="mt-0.5 inline-flex items-center gap-1 text-[11.5px] text-faint">
                        <MapPin size={11} /> {e.where}
                      </p>
                      <a
                        href={e.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-flex items-center gap-1 self-start text-[12px] font-bold text-brand-600 underline-offset-2 hover:underline"
                      >
                        Confirm on {e.sourceLabel} <ExternalLink size={12} />
                      </a>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        </div>

        {/* Honesty footer — dated, sourced, never invented */}
        <p className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] leading-relaxed text-faint">
          <Verified />
          <span>
            Festival dates follow Nepal’s lunar calendar and shift each year — these are the
            widely-published 2026–27 dates ({' '}
            <a
              href={FESTIVAL_SOURCE.url}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-brand-600 underline-offset-2 hover:underline"
            >
              source
            </a>
            ), so confirm against the official notice. Events are organiser-published and were
            checked on {fmtDate(EVENTS_CHECKED_ISO)} — confirm with the source before you go. We
            don’t invent events.
          </span>
        </p>
      </div>
    </section>
  )
}
