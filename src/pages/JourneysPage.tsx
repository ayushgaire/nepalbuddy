import { PageHeader } from '@/components/layout/PageHeader'
import { lazy, Suspense, useMemo, useState } from 'react'
import { usePaged } from '@/lib/usePaged'
import ShowMore from '@/components/ShowMore'
import { Link, useSearchParams } from 'react-router-dom'
import { Map as MapIcon, Plus } from 'lucide-react'
import Seo from '@/components/Seo'
import { ROUTE_META } from '@/lib/routeMeta'
import JourneyCard from '@/components/journeys/JourneyCard'
import {
  journeys, LENGTH_LABEL, MONTH_SHORT, nepalMonth, seasonFit, THEME_LABEL, THEME_LABEL_NE,
  type JourneyTheme, type LengthBucket,
} from '@/lib/journeys'
import { CatalogSelect } from '@/components/CatalogFields'

const JourneysOverviewMap = lazy(() => import('@/components/journeys/JourneysOverviewMap'))

const THEMES = Object.keys(THEME_LABEL) as JourneyTheme[]
const LENGTHS = Object.keys(LENGTH_LABEL) as LengthBucket[]

/* All ready-made journeys: pick by how long you have and what you love.
   Light on words: the photos, the route shapes and the map do the talking. */
export default function JourneysPage() {
  const [params, setParams] = useSearchParams()
  const [mapOpen, setMapOpen] = useState(() => params.get('map') === '1')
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
    if (params.get('now') === '1' && pickedMonth != null) next.set('month', String(pickedMonth + 1))
    next.delete('now')
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  return (
    <div className="pb-16 pt-16 text-ink">
      <Seo {...ROUTE_META['/journeys']} />
      <PageHeader
        nepali="कहाँ जाने?"
        title={<>Pick <em>a journey</em></>}
        subtitle="Find a route for your season, pace and time in Nepal."
      />
      <div className="container-px">
        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
          <CatalogSelect label="Trip length" value={length} onChange={(v) => set('days', v)}>
            <option value="">Any length</option>
            {LENGTHS.map((l) => <option key={l} value={l}>{LENGTH_LABEL[l]}</option>)}
          </CatalogSelect>
          <CatalogSelect label="Travel month" value={pickedMonth == null ? '' : String(pickedMonth + 1)} onChange={(v) => set('month', v)}>
            <option value="">Any month</option>
            {MONTH_SHORT.map((m, i) => <option key={m} value={i + 1}>{m}{i === thisMonth && ' (now)'}</option>)}
          </CatalogSelect>
          <CatalogSelect label="Highest point" value={alt} onChange={(v) => set('alt', v)}>
            <option value="">Any altitude</option>
            {ALT_BANDS.map((b) => <option key={b.id} value={b.id}>{b.label}</option>)}
          </CatalogSelect>
          <CatalogSelect label="Journey style" value={theme} onChange={(v) => set('theme', v)}>
            <option value="">All styles</option>
            {THEMES.map((t) => <option key={t} value={t}>{THEME_LABEL[t]} · {THEME_LABEL_NE[t]}</option>)}
          </CatalogSelect>
        </div>
        {alt === 'easy' && (
          <p className="mt-3 text-sm text-muted">
            Based on the highest listed stop. This includes city, jungle and lake routes with no listed height.
          </p>
        )}
        <div className="my-3 flex flex-wrap items-center justify-between gap-x-3 text-sm font-medium">
          <p className="py-2 text-muted" role="status">
            {shown.length} {shown.length === 1 ? 'journey' : 'journeys'}
            {theme && THEME_LABEL[theme] && <> · {THEME_LABEL[theme]}</>}
            {alt && <> · {ALT_BANDS.find((b) => b.id === alt)?.label ?? alt}</>}
          </p>
          {shown.length > 0 && (
            <div className="flex items-center gap-4">
              {(length || theme || pickedMonth != null || alt) && (
                <button className="min-h-11 underline underline-offset-4" onClick={() => setParams({}, { replace: true })}>Clear filters</button>
              )}
              <button className="btn-outline min-h-11" aria-expanded={mapOpen} onClick={() => setMapOpen(!mapOpen)}>
                <MapIcon size={16} aria-hidden /> {mapOpen ? 'Hide map' : 'Show map'}
              </button>
            </div>
          )}
        </div>
        {mapOpen && shown.length > 0 && (
          <section aria-label="Map of journeys" className="mb-5">
            <Suspense fallback={<div className="h-72 rounded-token-xl bg-canvas sm:h-96" />}>
              <JourneysOverviewMap journeys={shown} className="h-72 rounded-token-xl border border-line sm:h-96" />
            </Suspense>
            <p className="mt-2 text-sm text-muted">Select a starting point to open a journey.</p>
          </section>
        )}
        {shown.length ? (
          <ul className="mt-4 grid gap-5 min-[520px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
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
            <p className="font-semibold text-ink-900">No journeys match those filters.</p>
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
            <Plus size={16} /> Build from scratch
          </Link>
        </div>
      </div>
    </div>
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
