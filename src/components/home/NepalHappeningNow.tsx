import { useEffect, useMemo, useRef, useState } from 'react'
import { MapPin, ExternalLink, Music, Building2, Sparkles, Ticket } from 'lucide-react'
import { Verified } from '@/components/trust/TrustChips'
import { localImage } from '@/lib/images'
import { useAutoScroll } from '@/hooks/useAutoScroll'
import {
  FESTIVALS, CURATED_EVENTS, EVENTS_CHECKED_ISO, FESTIVAL_SOURCE,
  type EventKind,
} from '@/data/events'

/* ── What's happening in Nepal now ──
   One living calendar, merged: recurring festivals (each with a real catalogue
   place photo) and real, dated one-off events (concerts, expos). It auto-slides
   left → right and pauses on hover/touch.

   Honesty (the site's whole point):
   - Festival dates are published but most follow the lunar calendar, so they
     shift a little each year — the footer says so and links a source. Countdowns
     are computed live from the clock, never invented.
   - Curated events rot, so each links to where it was found and the set is
     stamped "checked on <date> — confirm with the source". Nothing is faked. */

const DAY_MS = 86_400_000
const REFRESH_MS = 60_000

type Kind = 'Festival' | EventKind

interface Happening {
  key: string
  kind: Kind
  name: string
  date: string
  days: number
  dateLabel: string
  where: string
  blurb: string
  imageSlug?: string
  lunar?: boolean
  sourceUrl?: string
  sourceLabel?: string
}

const KIND_META: Record<Kind, { icon: typeof Music; color: string }> = {
  Festival: { icon: Sparkles, color: '#c85a2e' },
  Concert: { icon: Music, color: '#003893' },
  Expo: { icon: Building2, color: '#2e9e5b' },
  Theatre: { icon: Ticket, color: '#8e4ea8' },
}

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

export default function NepalHappeningNow() {
  const now = useNow()
  const railRef = useRef<HTMLUListElement>(null)

  const items = useMemo<Happening[]>(() => {
    const festivals: Happening[] = FESTIVALS.map((f) => ({
      key: `fest-${f.name}`,
      kind: 'Festival',
      name: f.name,
      date: f.date,
      days: daysUntil(f.date, now),
      dateLabel: fmtDate(f.date) + (f.lunar ? ' · approx.' : ''),
      where: f.where,
      blurb: f.blurb,
      imageSlug: f.imageSlug,
      lunar: f.lunar,
    }))
    const events: Happening[] = CURATED_EVENTS.map((e) => ({
      key: `ev-${e.name}`,
      kind: e.kind,
      name: e.name,
      date: e.date,
      days: daysUntil(e.date, now),
      dateLabel: e.dateLabel,
      where: e.where,
      blurb: e.blurb,
      sourceUrl: e.sourceUrl,
      sourceLabel: e.sourceLabel,
    }))
    return [...festivals, ...events]
      .filter((h) => !Number.isNaN(h.days) && h.days >= 0)
      .sort((a, b) => a.days - b.days)
      .slice(0, 12)
  }, [now])

  useAutoScroll(railRef, { enabled: items.length > 2 })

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
            One living calendar — festivals counting down from today, and real concerts
            and expos you can actually turn up to.
          </p>
        </div>

        {items.length === 0 ? (
          <div className="rounded-token-xl border border-dashed border-[#d7d4cc] bg-surface p-6 text-[13.5px] leading-relaxed text-muted">
            Nothing confirmed on the calendar right now. We only list things we can point
            you to a source for — so this stays empty rather than inventing one.
          </div>
        ) : (
          <ul
            ref={railRef}
            aria-label="Upcoming festivals and events in Nepal"
            className="no-scrollbar edge-fade-x -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-4 pb-1 sm:mx-0 sm:px-0"
          >
            {items.map((h) => (
              <HappeningCard key={h.key} h={h} />
            ))}
          </ul>
        )}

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

function HappeningCard({ h }: { h: Happening }) {
  const meta = KIND_META[h.kind]
  const Icon = meta.icon
  const photo = h.imageSlug ? localImage(h.imageSlug) : undefined

  return (
    <li
      data-slide
      className="group flex w-[78%] shrink-0 snap-start flex-col overflow-hidden rounded-token-xl border border-line bg-surface transition hover:-translate-y-0.5 hover:shadow-lift sm:w-[300px]"
    >
      <div className="relative aspect-[16/10] overflow-hidden">
        {photo ? (
          <img
            src={photo}
            alt={h.name}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-105"
          />
        ) : (
          <div
            className="grid h-full w-full place-items-center"
            style={{ background: `linear-gradient(135deg, ${meta.color}22, ${meta.color}0a)` }}
            aria-hidden
          >
            <Icon size={40} strokeWidth={1.5} style={{ color: meta.color }} />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/5 to-transparent" />
        <span
          className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold text-white"
          style={{ backgroundColor: meta.color }}
        >
          <Icon size={12} /> {h.kind}
        </span>
        <span className="absolute right-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[11.5px] font-bold tabular-nums text-ink">
          {countdown(h.days)}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-[15.5px] font-bold leading-tight text-ink">{h.name}</h3>
        <p className="mt-1 flex-1 text-[12.5px] leading-relaxed text-muted">{h.blurb}</p>
        <p className="mt-2.5 text-[12px] font-semibold text-ink">{h.dateLabel}</p>
        <p className="mt-0.5 inline-flex items-center gap-1 text-[11.5px] text-faint">
          <MapPin size={11} /> {h.where}
        </p>
        {h.sourceUrl && (
          <a
            href={h.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center gap-1 self-start text-[12px] font-bold text-brand-600 underline-offset-2 hover:underline"
          >
            Confirm on {h.sourceLabel} <ExternalLink size={12} />
          </a>
        )}
      </div>
    </li>
  )
}
