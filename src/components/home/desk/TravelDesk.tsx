import { lazy, Suspense, useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { BedDouble, Compass, MountainSnow, Plane, type LucideIcon } from 'lucide-react'
import WidgetBoundary from '@/components/WidgetBoundary'
import {
  DESK_TABS,
  deskPlace,
  nepalToday,
  readDesk,
  validateExperiences,
  validateExplore,
  validateFlights,
  validateStays,
  writeDesk,
  type DeskErrors,
  type DeskTab,
  type DeskValues,
} from '@/lib/travelDesk'
import { ExperienceFields, ExploreFields, FlightFields, StayFields } from './forms'

// Each result list pulls its own slice of the catalogue, only once asked for.
const EventResults = lazy(() => import('./EventResults'))
const FlightResults = lazy(() => import('./FlightResults'))
const StayResults = lazy(() => import('./StayResults'))
const ExperienceResults = lazy(() => import('./ExperienceResults'))

const TABS: Record<DeskTab, { label: string; icon: LucideIcon; footnote: string }> = {
  explore: { label: 'Explore', icon: Compass, footnote: 'The date narrows festivals and events only. Places have no booking calendar here.' },
  flights: { label: 'Flights', icon: Plane, footnote: 'Route guidance for domestic flights. NepalBuddy sells no tickets.' },
  stays: { label: 'Stays', icon: BedDouble, footnote: 'Properties are listed with their own booking links. Nothing is reserved until they confirm.' },
  experiences: { label: 'Experiences', icon: MountainSnow, footnote: 'Operators confirm dates, places and prices.' },
}

const CATEGORY_INTEREST: Record<string, string> = {
  treks: 'Treks',
  wildlife: 'Wildlife & Safari',
  lakes: 'Lakes',
  adventure: 'Adventure',
}

/** Where an Explore search for places goes. */
function exploreTarget(v: DeskValues['explore']): string {
  if (v.interest === 'food') return '/culture#food'
  const params = new URLSearchParams()
  const place = deskPlace(v.place)
  if (place) params.set('q', place.q)
  if (v.interest === 'nature' || v.interest === 'culture') params.set('theme', v.interest)
  const category = CATEGORY_INTEREST[v.interest]
  if (category) params.set('cat', category)
  const query = params.toString()
  return query ? `/explore?${query}` : '/explore'
}

type Errors = { [T in DeskTab]: DeskErrors<T> }
const NO_ERRORS: Errors = { explore: {}, flights: {}, stays: {}, experiences: {} }

export default function TravelDesk() {
  const [params] = useSearchParams()
  const { hash } = useLocation()
  const navigate = useNavigate()
  const today = nepalToday()
  const fromUrl = readDesk(params, today)
  const { tab } = fromUrl

  // What is typed lives here, so it survives switching tabs. What was searched
  // lives in the URL, so it can be shared and survives Back.
  const [draft, setDraft] = useState<DeskValues>(fromUrl.values)
  const [searched, setSearched] = useState<Partial<DeskValues>>({})
  const [errors, setErrors] = useState<Errors>(NO_ERRORS)
  const form = useRef<HTMLFormElement>(null)
  const query = params.toString()

  useEffect(() => {
    const next = readDesk(new URLSearchParams(query), nepalToday())
    if (!next.submitted) return
    // Coming back to a tab rewrites its last search into the URL. Leave the
    // form alone then, or whatever was typed since would be lost.
    if (JSON.stringify(searched[next.tab]) === JSON.stringify(next.values[next.tab])) return
    setDraft((d) => ({ ...d, [next.tab]: next.values[next.tab] }))
    setSearched((s) => ({ ...s, [next.tab]: next.values[next.tab] }))
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs when the URL changes, not on each search
  }, [query])

  // Keeping the hash stops the layout from jumping back to the top.
  const setUrl = (next: URLSearchParams) => navigate({ search: next.toString(), hash }, { replace: true })

  const select = (next: DeskTab) => {
    const done = searched[next]
    setUrl(writeDesk(params, next, done ?? draft[next], Boolean(done)))
  }

  const onTabKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (!step) return
    e.preventDefault()
    const next = DESK_TABS[(DESK_TABS.indexOf(tab) + step + DESK_TABS.length) % DESK_TABS.length]
    select(next)
    document.getElementById(`desk-tab-${next}`)?.focus()
  }

  const change = <T extends DeskTab>(key: T) => (patch: Partial<DeskValues[T]>) => {
    setDraft((d) => ({ ...d, [key]: { ...d[key], ...patch } }))
    setErrors((e) => ({ ...e, [key]: {} }))
  }

  const problems = (): DeskErrors<DeskTab> => {
    if (tab === 'explore') return validateExplore(draft.explore, today)
    if (tab === 'flights') return validateFlights(draft.flights, today)
    if (tab === 'stays') return validateStays(draft.stays, today)
    return validateExperiences(draft.experiences, today)
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const found = problems()
    setErrors((e) => ({ ...e, [tab]: found }))
    const first = Object.keys(found)[0]
    if (first) {
      form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus()
      return
    }
    if (tab === 'explore') {
      // No date means "from today" for the events list.
      const values = { ...draft.explore, date: draft.explore.date || today }
      if (values.interest !== 'events') {
        navigate(exploreTarget(values))
        return
      }
      setSearched((s) => ({ ...s, explore: values }))
      setUrl(writeDesk(params, 'explore', values, true))
      return
    }
    setSearched((s) => ({ ...s, [tab]: draft[tab] }))
    setUrl(writeDesk(params, tab, draft[tab], true))
  }

  // A hand-edited or out-of-date link must not show results for bad input.
  const shown = fromUrl.submitted ? fromUrl.values : null
  const resultKey = query

  return (
    <div className="rounded-[19px] border border-hub-line bg-hub-surface p-4 shadow-desk sm:p-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <h2 id="desk-title" className="font-display text-2xl font-medium text-hub-ink">
          Travel <em className="summit-italic">desk</em>
        </h2>
        <div role="tablist" aria-labelledby="desk-title" onKeyDown={onTabKey} className="grid grid-cols-4 gap-1 sm:flex sm:gap-2">
          {DESK_TABS.map((id) => {
            const { label, icon: Icon } = TABS[id]
            const on = id === tab
            return (
              <button
                key={id}
                id={`desk-tab-${id}`}
                type="button"
                role="tab"
                aria-selected={on}
                aria-controls="desk-panel"
                tabIndex={on ? 0 : -1}
                onClick={() => select(id)}
                className="flex min-h-12 min-w-0 flex-col items-center justify-center gap-1 rounded-xl border border-transparent px-1 py-1.5 text-[12px] font-bold text-hub-muted transition hover:bg-hub-soft aria-selected:bg-hub-forest aria-selected:text-white sm:min-h-11 sm:flex-row sm:gap-2 sm:rounded-full sm:border-hub-line sm:px-4 sm:text-sm sm:aria-selected:border-hub-forest"
              >
                <Icon size={17} aria-hidden />
                {label}
              </button>
            )
          })}
        </div>
      </div>

      <div id="desk-panel" role="tabpanel" aria-labelledby={`desk-tab-${tab}`} className="mt-4 border-t border-hub-line pt-4">
        <form ref={form} onSubmit={submit} noValidate>
          {tab === 'explore' && <ExploreFields values={draft.explore} errors={errors.explore} today={today} onChange={change('explore')} />}
          {tab === 'flights' && <FlightFields values={draft.flights} errors={errors.flights} today={today} onChange={change('flights')} />}
          {tab === 'stays' && <StayFields values={draft.stays} errors={errors.stays} today={today} onChange={change('stays')} />}
          {tab === 'experiences' && <ExperienceFields values={draft.experiences} errors={errors.experiences} today={today} onChange={change('experiences')} />}
        </form>
        <p className="mt-3 text-[13px] text-hub-muted">
          {TABS[tab].footnote}
          {tab === 'explore' && (
            <>
              {' '}
              <Link to="/?ask=1" className="font-semibold text-hub-forest underline underline-offset-2">
                Or ask in your own words
              </Link>
            </>
          )}
        </p>

        {shown && (
          <WidgetBoundary key={resultKey} label="These results" link={{ href: '/explore', text: 'Browse the guide' }} className="mt-4">
            <Suspense fallback={<p className="mt-5 border-t border-hub-line pt-5 text-sm text-hub-muted" role="status">Loading results…</p>}>
              {tab === 'explore' && shown.explore.interest === 'events' && !validateExplore(shown.explore, today).date && <EventResults values={shown.explore} />}
              {tab === 'flights' && !Object.keys(validateFlights(shown.flights, today)).length && <FlightResults values={shown.flights} />}
              {tab === 'stays' && !Object.keys(validateStays(shown.stays, today)).length && <StayResults values={shown.stays} />}
              {tab === 'experiences' && !validateExperiences(shown.experiences, today).date && <ExperienceResults values={shown.experiences} />}
            </Suspense>
          </WidgetBoundary>
        )}
      </div>
    </div>
  )
}
