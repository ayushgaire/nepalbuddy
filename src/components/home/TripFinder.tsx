import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Landmark, Mountain, PawPrint, Waves, Search, Route } from 'lucide-react'
import {
  journeys, LENGTH_LABEL, MONTH_SHORT, nepalMonth, seasonFit, THEME_COLOR, THEME_LABEL,
  type Journey, type JourneyTheme, type LengthBucket,
} from '@/lib/journeys'
import { photo } from '@/lib/images'
import SmartImage from '@/components/SmartImage'
import { cn } from '@/lib/utils'

const THEME_ICON: Record<JourneyTheme, typeof Mountain> = {
  mountains: Mountain,
  wildlife: PawPrint,
  heritage: Landmark,
  lakes: Waves,
}
const SHORT_THEME: Record<JourneyTheme, string> = {
  mountains: 'Mountains',
  wildlife: 'Wildlife',
  heritage: 'Temples',
  lakes: 'Lakes',
}
const THEMES = Object.keys(THEME_LABEL) as JourneyTheme[]
const LENGTHS = Object.keys(LENGTH_LABEL) as LengthBucket[]

/** Same rule as the Journeys page: only routes in season that month, shortest first. */
function pick(length: LengthBucket | null, theme: JourneyTheme | null, month: number): Journey[] {
  return journeys
    .filter((j) => (!length || j.length === length) && (!theme || j.theme === theme) && seasonFit(j, month) === 'good')
    .sort((a, b) => a.days - b.days)
}

/* Three taps to a route: how long, what you love, when. Results update as you
   tap, and the button opens the full list with the same picks applied. */
export default function TripFinder({ onAsk }: { onAsk?: () => void }) {
  const thisMonth = nepalMonth()
  const [length, setLength] = useState<LengthBucket | null>(null)
  const [theme, setTheme] = useState<JourneyTheme | null>(null)
  const [month, setMonth] = useState(thisMonth)
  const results = useMemo(() => pick(length, theme, month), [length, theme, month])

  const query = new URLSearchParams()
  if (length) query.set('days', length)
  if (theme) query.set('theme', theme)
  query.set('month', String(month + 1))

  return (
    <div className="rounded-token-xl border border-white/10 bg-surface p-4 text-ink shadow-lift sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="flex items-center gap-2 text-[15px] font-bold text-ink-900">
          <Route size={17} className="text-brand-600" aria-hidden /> Find your journey
        </p>
        {onAsk && (
          <button type="button" onClick={onAsk} className="inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold text-muted hover:bg-canvas hover:text-ink-900">
            <Search size={14} aria-hidden /> Search instead
          </button>
        )}
      </div>

      <fieldset className="mt-3">
        <legend className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-faint">How long</legend>
        <div className="grid grid-cols-3 gap-1.5">
          {LENGTHS.map((l) => (
            <Choice key={l} on={length === l} onClick={() => setLength(length === l ? null : l)}>{LENGTH_LABEL[l]}</Choice>
          ))}
        </div>
      </fieldset>

      <fieldset className="mt-3">
        <legend className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-faint">What you love</legend>
        <div className="grid grid-cols-4 gap-1.5">
          {THEMES.map((t) => {
            const Icon = THEME_ICON[t]
            const on = theme === t
            return (
              <button
                key={t}
                type="button"
                aria-pressed={on}
                aria-label={THEME_LABEL[t]}
                onClick={() => setTheme(on ? null : t)}
                className={cn(
                  'flex min-h-16 flex-col items-center justify-center gap-1 rounded-xl border text-[12px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500',
                  on ? 'border-transparent text-white' : 'border-line bg-paper text-ink-700 hover:border-ink-300',
                )}
                style={on ? { background: THEME_COLOR[t] } : undefined}
              >
                <Icon size={19} aria-hidden style={on ? undefined : { color: THEME_COLOR[t] }} />
                {SHORT_THEME[t]}
              </button>
            )
          })}
        </div>
      </fieldset>

      <label className="mt-3 flex items-center justify-between gap-3">
        <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-faint">When</span>
        <select
          value={month}
          onChange={(e) => setMonth(Number(e.target.value))}
          className="min-h-10 flex-1 cursor-pointer rounded-full border border-line bg-paper px-4 text-[13px] font-semibold text-ink-900 outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
        >
          {MONTH_SHORT.map((m, i) => (
            <option key={m} value={i}>{i === thisMonth ? `${m} (now)` : m}</option>
          ))}
        </select>
      </label>

      <ul className="mt-4 space-y-1.5" aria-live="polite" aria-label="Matching journeys">
        {results.slice(0, 3).map((j) => (
          <li key={j.trip.id}>
            <Link to={`/journeys/${j.trip.id}`} className="group flex items-center gap-3 rounded-xl p-1.5 transition hover:bg-canvas">
              <SmartImage src={photo(j.trip.photo, 160, 160)} alt="" className="h-12 w-12 shrink-0 overflow-hidden rounded-lg" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[14px] font-bold text-ink-900">{j.trip.title}</span>
                <span className="block text-[12px] text-muted">
                  {j.days} days
                  {j.topAltitude ? ` · up to ${j.topAltitude.toLocaleString('en-US')} m` : ''}
                </span>
              </span>
              <ArrowRight size={16} className="shrink-0 text-faint transition group-hover:translate-x-0.5 group-hover:text-brand-600" aria-hidden />
            </Link>
          </li>
        ))}
        {!results.length && <li className="rounded-xl bg-canvas p-3 text-[13px] text-muted">No route fits all three yet. Try another month or length.</li>}
      </ul>

      <Link
        to={results.length ? `/journeys?${query.toString()}` : '/journeys'}
        className="mt-3 flex min-h-12 items-center justify-center gap-2 rounded-full bg-brand-600 px-5 text-sm font-bold text-white transition hover:bg-brand-700"
      >
        {results.length ? `See all ${results.length} on the map` : 'See every journey'} <ArrowRight size={16} aria-hidden />
      </Link>
    </div>
  )
}

function Choice({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={cn(
        'min-h-10 rounded-full border text-[13px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500',
        on ? 'border-ink-900 bg-ink-900 text-white' : 'border-line bg-paper text-ink-700 hover:border-ink-300',
      )}
    >
      {children}
    </button>
  )
}
