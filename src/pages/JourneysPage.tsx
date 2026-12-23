import { lazy, Suspense, useMemo } from 'react'
import { usePaged } from '@/lib/usePaged'
import ShowMore from '@/components/ShowMore'
import { Link, useSearchParams } from 'react-router-dom'
import { Map as MapIcon, Sparkles } from 'lucide-react'
import Seo from '@/components/Seo'
import JourneyCard from '@/components/journeys/JourneyCard'
import {
  journeys, LENGTH_LABEL, MONTH_SHORT, THEME_COLOR, nepalMonth, seasonFit, THEME_LABEL, THEME_LABEL_NE,
  type JourneyTheme, type LengthBucket,
} from '@/lib/journeys'
import { cn } from '@/lib/utils'

const JourneysOverviewMap = lazy(() => import('@/components/journeys/JourneysOverviewMap'))

const THEMES = Object.keys(THEME_LABEL) as JourneyTheme[]
const LENGTHS = Object.keys(LENGTH_LABEL) as LengthBucket[]

/* All ready-made journeys: pick by how long you have and what you love.
   Light on words: the photos, the route shapes and the map do the talking. */
export default function JourneysPage() {
  const [params, setParams] = useSearchParams()
  const theme = (params.get('theme') as JourneyTheme | null) ?? null
  const length = (params.get('days') as LengthBucket | null) ?? null
  // ?month=1..12 picks any month; the older ?now=1 means this month in Nepal.
  const thisMonth = nepalMonth()
  const monthParam = Number(params.get('month'))
  const pickedMonth: number | null =
    monthParam >= 1 && monthParam <= 12 ? monthParam - 1 : params.get('now') === '1' ? thisMonth : null

  const alt = (params.get('alt') as AltBand | null) ?? null
  const shown = useMemo(
    () =>
      journeys.filter(
        (j) =>
          (!theme || j.theme === theme) &&
          (!length || j.length === length) &&
          (pickedMonth == null || seasonFit(j, pickedMonth) === 'good') &&
          (!alt || altitudeOf(j) === alt),
      ),
    [theme, length, pickedMonth, alt],
  )
  const page = usePaged(shown, 12, params.toString())

  const set = (key: 'theme' | 'days' | 'month' | 'alt', value: string | null) => {
    const next = new URLSearchParams(params)
    next.delete('now')
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  return (
    <div className="bg-paper pb-16 pt-24 text-ink sm:pt-28">
      <Seo
        title="Journeys across Nepal"
        description={`${journeys.length} ready-made Nepal routes, each laid out day by day on a map with every stop, how you travel and where to stay.`}
      />
      <div className="container-px">
        <header className="max-w-3xl">
          <p className="eyebrow-luxe mb-3">
            <span lang="ne" className="font-deva text-[16px] normal-case tracking-normal">कहाँ जाने?</span>
            <span aria-hidden className="h-3 w-px bg-brass-300/60" /> Journeys
          </p>
          <h1 className="h-luxe text-[40px] leading-[1.02] text-ink-900 sm:text-[56px]">
            Pick a journey. <em className="not-italic text-brand-600">Every stop is on the map.</em>
          </h1>
        </header>

        {/* Filters */}
        <div className="mt-7 space-y-3">
          <FilterRow label="How long" ariaLabel="Trip length">
            <Chip active={!length} onClick={() => set('days', null)}>Any length</Chip>
            {LENGTHS.map((l) => (
              <Chip key={l} active={length === l} onClick={() => set('days', length === l ? null : l)}>
                {LENGTH_LABEL[l]}
              </Chip>
            ))}
          </FilterRow>
          <FilterRow label="When" ariaLabel="When you travel">
            <Chip active={pickedMonth == null} onClick={() => set('month', null)}>Any time</Chip>
            <Chip active={pickedMonth === thisMonth} onClick={() => set('month', pickedMonth === thisMonth ? null : String(thisMonth + 1))}>
              Good now ({MONTH_SHORT[thisMonth]})
            </Chip>
            <label className="relative inline-flex shrink-0">
              <span className="sr-only">Pick another month</span>
              <select
                value={pickedMonth != null && pickedMonth !== thisMonth ? String(pickedMonth + 1) : ''}
                onChange={(e) => set('month', e.target.value || null)}
                className={cn(
                  'min-h-10 cursor-pointer rounded-full border px-4 text-[13px] font-semibold outline-none transition focus-visible:ring-2 focus-visible:ring-brand-500',
                  pickedMonth != null && pickedMonth !== thisMonth ? 'border-ink-900 bg-ink-900 text-white' : 'border-line bg-surface text-ink-700',
                )}
              >
                <option value="">Another month…</option>
                {MONTH_SHORT.map((m, i) => (i === thisMonth ? null : <option key={m} value={i + 1}>Good in {m}</option>))}
              </select>
            </label>
          </FilterRow>
          <FilterRow label="Highest point" ariaLabel="Highest point">
            <Chip active={!alt} onClick={() => set('alt', null)}>Any</Chip>
            {ALT_BANDS.map((b) => (
              <Chip key={b.id} active={alt === b.id} onClick={() => set('alt', alt === b.id ? null : b.id)}>
                {b.label}
              </Chip>
            ))}
          </FilterRow>
          {alt === 'easy' && (
            <p className="text-[12px] text-faint">
              From the highest stop we list. City, jungle and lake routes with no listed height count as easy.
            </p>
          )}
          <FilterRow label="What you love" ariaLabel="Journey style">
            <Chip active={!theme} onClick={() => set('theme', null)}>Everything</Chip>
            {THEMES.map((t) => (
              <Chip key={t} active={theme === t} onClick={() => set('theme', theme === t ? null : t)}>
                <span aria-hidden className="h-2.5 w-2.5 rounded-full" style={{ background: THEME_COLOR[t] }} />
                {THEME_LABEL[t]}
                <span lang="ne" className="font-deva text-[12px] font-medium opacity-70">{THEME_LABEL_NE[t]}</span>
              </Chip>
            ))}
          </FilterRow>
        </div>

        {/* Map of where each journey starts */}
        <section aria-label="Map of journeys" className="mt-7">
          <Suspense fallback={<div className="h-72 rounded-token-xl bg-canvas sm:h-96" />}>
            <JourneysOverviewMap journeys={shown} className="h-72 rounded-token-xl border border-line shadow-card sm:h-96" />
          </Suspense>
          <p className="mt-2 flex items-center gap-1.5 text-[12px] text-faint">
            <MapIcon size={13} aria-hidden /> Each dot is where a journey starts. Tap one to open it.
          </p>
        </section>

        <p className="mt-8 text-sm font-semibold text-muted" aria-live="polite">
          {shown.length} {shown.length === 1 ? 'journey' : 'journeys'}
        </p>
        {shown.length ? (
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
            {page.visible.map((j, i) => (
              <li key={j.trip.id}>
                <JourneyCard journey={j} eager={i < 4} month={pickedMonth ?? undefined} />
              </li>
            ))}
          </ul>
        ) : null}
        <ShowMore left={page.left} onClick={page.more} noun="journeys" />
        {shown.length ? null : (
          <div className="mt-4 rounded-token-xl border border-line bg-surface p-8 text-center">
            <p className="font-semibold text-ink-900">No journey fits both picks yet.</p>
            <button type="button" className="btn-outline mt-4" onClick={() => setParams({}, { replace: true })}>
              Clear filters
            </button>
          </div>
        )}

        <div className="mt-12 flex flex-col items-start gap-4 rounded-token-xl border border-brass-500/40 bg-surface p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            <h2 className="h-luxe text-[24px] text-ink-900">Want your own route?</h2>
            <p className="mt-1 text-[14px] text-muted">Start blank and add stops day by day.</p>
          </div>
          <Link to="/plan?starter=custom" className="btn-primary">
            <Sparkles size={16} /> Build from scratch
          </Link>
        </div>
      </div>
    </div>
  )
}

function FilterRow({ label, ariaLabel, children }: { label: string; ariaLabel: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
      <span className="w-28 shrink-0 text-[12px] font-bold uppercase tracking-[0.12em] text-faint">{label}</span>
      <div role="group" aria-label={ariaLabel} className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden">
        {children}
      </div>
    </div>
  )
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'inline-flex min-h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-4 text-[13px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500',
        active ? 'border-ink-900 bg-ink-900 text-white' : 'border-line bg-surface text-ink-700 hover:border-ink-300',
      )}
    >
      {children}
    </button>
  )
}

/* Highest point, from the stops' listed altitudes. Families and older
   travellers asked for an easy option; trekkers for the high routes. */
type AltBand = 'easy' | 'mid' | 'high'
const ALT_BANDS: { id: AltBand; label: string }[] = [
  { id: 'easy', label: 'Under 2,500 m' },
  { id: 'mid', label: '2,500 to 4,000 m' },
  { id: 'high', label: 'Over 4,000 m' },
]
function altitudeOf(j: (typeof journeys)[number]): AltBand | null {
  const top = j.topAltitude
  if (top == null) return j.theme === 'mountains' ? null : 'easy'
  if (top < 2500) return 'easy'
  return top <= 4000 ? 'mid' : 'high'
}
