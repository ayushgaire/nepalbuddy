import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowDown, ArrowRight, ArrowUp, FileCheck2, Heart, List, Map as MapIcon, Plus, Route, X } from 'lucide-react'
import Seo from '@/components/Seo'
import Picture from '@/components/Picture'
import WidgetBoundary from '@/components/WidgetBoundary'
import FlightRoutes from '@/components/plan/FlightRoutes'
import { smallPhoto } from '@/lib/images'
import { useWishlist } from '@/context/WishlistContext'
import { useAuth } from '@/context/AuthContext'
import { destinations, getDestination } from '@/data/destinations'
import type { Destination } from '@/data/types'
import { admissionPrices, travelerCategories, type TravelerCategory } from '@/data/travelPrices'
import { getStarterTrip } from '@/data/starterTrips'
import { addStop, appendStop, loadDraft, MAX_PLAN_DAYS, readPlanKey, saveDraft, SEASONS, type PlanDraft } from '@/lib/plannerDraft'
import { addTripItem, createTrip, deleteTrip, listTrips, updateTrip, type Trip } from '@/lib/trips'

const NepalMap = lazy(() => import('@/components/map/NepalMap'))
const stopOptions = [...destinations].sort((a, b) => a.name.localeCompare(b.name))

export default function PlanPage() {
  const [params] = useSearchParams()
  const starter = getStarterTrip(params.get('starter'))
  const planKey = starter?.id ?? (params.get('starter') === 'custom' ? 'custom' : readPlanKey())
  return <PlanEditor key={planKey} planKey={planKey} addSlug={params.get('add')} />
}

function PlanEditor({ planKey, addSlug }: { planKey: string; addSlug: string | null }) {
  const { saved } = useWishlist()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const starter = getStarterTrip(planKey)
  const [draft, setDraft] = useState(() => loadDraft(planKey, saved))
  const [storageAvailable, setStorageAvailable] = useState(true)
  const [selected, setSelected] = useState<string | null>(null)
  const [showMobileMap, setShowMobileMap] = useState(false)
  const [travelerCategory, setTravelerCategory] = useState<TravelerCategory | ''>('')
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  useEffect(() => { setStorageAvailable(saveDraft(planKey, draft)) }, [planKey, draft])

  useEffect(() => {
    if (!addSlug) return
    if (getDestination(addSlug)) {
      setDraft((current) => appendStop(current, addSlug))
      setSelected(addSlug)
    }
    const next = new URLSearchParams(params)
    next.delete('add')
    next.set('starter', planKey)
    setParams(next, { replace: true })
  }, [addSlug, params, planKey, setParams])

  const items = useMemo(() => draft.days.flat().map(getDestination).filter((item): item is Destination => !!item), [draft.days])
  const pins = useMemo(() => items.filter((item) => item.lat != null && item.lng != null), [items])
  const suggested = useMemo(() => {
    const monthsBySeason = {
      Spring: /mar|apr|may/gi, Autumn: /oct|nov/gi, Winter: /dec|jan|feb/gi, Monsoon: /jun|jul|aug|sep/gi,
    }
    const scores = Object.entries(monthsBySeason).map(([name, pattern]) => ({
      name,
      score: items.reduce((sum, item) => sum + ((item.bestSeason ?? '').match(pattern)?.length ?? 0), 0),
    })).sort((a, b) => b.score - a.score)
    return scores[0].score ? scores[0].name : null
  }, [items])
  const tripName = starter?.title ?? 'My Nepal trip'
  const chosen = selected && getDestination(selected)
  const admission = admissionPrices.filter((price) => items.some((item) => item.slug === price.slug))
  const admissionTotal = travelerCategory ? admission.reduce((total, line) => total + line[travelerCategory], 0) * draft.people : null
  const available = stopOptions.filter((item) => !items.includes(item))

  function moveStop(slug: string, from: number, to: number) {
    setDraft((current) => ({
      ...current,
      days: current.days.map((stops, index) => {
        if (index === from) return stops.filter((stop) => stop !== slug)
        if (index === to) return [...stops, slug]
        return stops
      }),
    }))
    if (selected === slug && to === -1) setSelected(null)
  }

  async function saveAsTrip() {
    if (!user || !items.length || saving) return
    setSaving(true)
    setSaveError(null)
    let tripId: string | undefined
    try {
      const trip = await createTrip(user.id, tripName)
      tripId = trip.id
      if (trip.party_size !== draft.people) await updateTrip(tripId, { party_size: draft.people })
      for (const [day, stops] of draft.days.entries()) {
        for (const [position, slug] of stops.entries()) {
          await addTripItem(tripId, { kind: 'destination', slug, day_index: day, position })
        }
      }
      navigate(`/trips/${tripId}`)
    } catch {
      if (tripId) {
        try { await deleteTrip(tripId) } catch {
          setSaving(false)
          setSaveError('Sync stopped midway. A partial trip may appear in My trips. This draft is still here.')
          return
        }
      }
      setSaveError('Couldn’t sync your trip. Your local draft is still available.')
      setSaving(false)
    }
  }

  return (
    <div className="container-px pb-12 pt-24 sm:pt-28">
      <Seo title={starter?.title ?? 'My trip'} noindex />
      <header className="border-b border-line pb-5 sm:pb-7">
        <p className="text-sm font-semibold text-brand-700">Trip planner</p>
        <h1 className="mt-1 max-w-4xl font-display text-4xl font-bold leading-tight text-ink sm:text-5xl">{starter?.title ?? 'My trip'}</h1>
        <p className="mt-2 text-sm text-muted">
          {draft.days.length} {draft.days.length === 1 ? 'day' : 'days'} · {items.length} {items.length === 1 ? 'stop' : 'stops'}
        </p>
        {starter && (
          <Link to={`/journeys/${starter.id}`} className="mt-2 inline-flex items-center gap-1.5 text-sm font-bold text-brand-600 hover:text-brand-700">
            <MapIcon size={15} aria-hidden /> See this journey on the map
          </Link>
        )}
        {/* One door for everything that is yours: this page holds the plan, the
            places you hearted (below) and, when signed in, your saved trips. */}
        <div className="mt-3 flex flex-wrap gap-2 print:hidden">
          <a href="#saved" className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 text-[13px] font-semibold text-ink-900 hover:border-brand-300">
            <Heart size={14} aria-hidden /> Saved places{saved.length > 0 && ` (${saved.length})`}
          </a>
          <Link to="/readiness" className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 text-[13px] font-semibold text-ink-900 hover:border-brand-300">
            <FileCheck2 size={14} aria-hidden /> Before you fly
          </Link>
        </div>
        {user && <SavedTripsStrip />}
        {!storageAvailable && <p role="status" className="mt-2 text-sm text-muted">Browser storage is unavailable. This draft may be lost on refresh.</p>}
      </header>

      <SavedPlaces
        days={draft.days}
        onAdd={(slug) => setDraft((current) => appendStop(current, slug))}
      />

      <FlightRoutes />

      {starter && (starter.summary || starter.bestSeason || starter.costNote || starter.arrangeYourself?.length) && (
        <section aria-label="About this route" className="mt-5 rounded-token-xl border border-line bg-paper p-4 sm:p-5">
          {starter.summary && <p className="text-sm text-ink">{starter.summary}</p>}
          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            {starter.bestSeason && (
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-muted">Best season</dt>
                <dd className="mt-0.5 text-sm text-ink">{starter.bestSeason}</dd>
              </div>
            )}
            {starter.costNote && (
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-muted">Indicative cost</dt>
                <dd className="mt-0.5 text-sm text-ink">{starter.costNote}</dd>
              </div>
            )}
          </dl>
          {starter.arrangeYourself?.length ? (
            <div className="mt-3">
              <dt className="text-xs font-semibold uppercase tracking-wide text-muted">You arrange this yourself</dt>
              <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm text-ink">
                {starter.arrangeYourself.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </div>
          ) : null}
          <p className="mt-3 text-xs text-muted">A self-guided plan — edit the days below. Costs are indicative estimates, not quotes; confirm transport, permits and stays before you book.</p>
        </section>
      )}

      {!items.length && !starter && (
        <section aria-labelledby="plan-starters" className="my-7">
          {/* The ready-made routes live on /journeys (map + day by day), so the
              planner points there instead of repeating all of them here. */}
          <Link
            to="/journeys"
            className="flex items-center justify-between gap-4 rounded-token-xl border border-brass-500/40 bg-surface p-5 transition hover:shadow-card"
          >
            <span>
              <span id="plan-starters" className="flex items-center gap-2 font-display text-xl font-bold text-ink">
                <Route size={18} className="text-brand-600" aria-hidden /> Start from a ready-made journey
              </span>
              <span className="mt-1 block text-sm text-muted">Pick one on the map, then tap “Make it my trip” to edit it here.</span>
            </span>
            <ArrowRight size={20} className="shrink-0 text-brand-600" aria-hidden />
          </Link>
        </section>
      )}

      <div className="mt-6 flex gap-2 lg:hidden print:hidden" aria-label="Planner view">
        <button type="button" className={showMobileMap ? 'btn-outline' : 'btn-primary'} onClick={() => setShowMobileMap(false)} aria-pressed={!showMobileMap}><List size={16} /> Days</button>
        <button type="button" className={showMobileMap ? 'btn-primary' : 'btn-outline'} onClick={() => setShowMobileMap(true)} aria-pressed={showMobileMap}><MapIcon size={16} /> Map</button>
      </div>

      <div className="mt-5 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)]">
        <div className={showMobileMap ? 'hidden lg:block print:block' : ''}>
          <ol className="space-y-3">
            {draft.days.map((stops, day) => (
              <li key={day} className="rounded-token-xl border border-line bg-surface p-4 sm:p-5">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-display text-lg font-bold">
                    Day {day + 1}{starter?.days[day]?.title ? <span className="font-sans text-base font-semibold text-muted"> · {starter.days[day].title}</span> : null}
                  </h2>
                  {day === draft.days.length - 1 && day > 0 && !stops.length && day >= (starter?.days.length ?? 1) && (
                    <button type="button" className="text-sm font-bold text-muted hover:text-brand-700 print:hidden" onClick={() => setDraft((current) => ({ ...current, days: current.days.slice(0, -1) }))}>Remove empty day</button>
                  )}
                </div>
                {starter?.days[day]?.base && <p className="mt-1 text-xs font-semibold text-muted">Base tonight: {starter.days[day].base}</p>}
                {starter?.days[day]?.transfer && <p className="mt-2 rounded-lg bg-paper p-3 text-sm text-muted">{starter.days[day].transfer}</p>}
                <ul className="mt-2 space-y-2">
                  {stops.map((slug) => {
                    const item = getDestination(slug)
                    if (!item) return null
                    return (
                      <li key={slug} className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 ${selected === slug ? 'border-brand-500 bg-brand-50' : 'border-line'}`}>
                        <div className="min-w-0 flex-1">
                          <button type="button" aria-pressed={selected === slug} onClick={() => setSelected(slug)} className="min-h-9 text-left text-sm font-bold hover:underline">{item.shortName ?? item.name}</button>
                          <p className="text-xs text-muted">
                            {item.region} ·{' '}
                            <Link className="hover:underline" to={`/destinations/${slug}`} aria-label={`${item.shortName ?? item.name} guide`}>View guide</Link>
                          </p>
                        </div>
                        <div className="flex print:hidden">
                          <button type="button" className="grid h-10 w-9 place-items-center rounded hover:bg-paper disabled:opacity-30" disabled={day === 0} onClick={() => moveStop(slug, day, day - 1)} aria-label={`Move ${item.name} to previous day`}><ArrowUp size={16} /></button>
                          <button type="button" className="grid h-10 w-9 place-items-center rounded hover:bg-paper disabled:opacity-30" disabled={day === draft.days.length - 1} onClick={() => moveStop(slug, day, day + 1)} aria-label={`Move ${item.name} to next day`}><ArrowDown size={16} /></button>
                          <button type="button" className="grid h-10 w-9 place-items-center rounded hover:bg-paper" onClick={() => moveStop(slug, day, -1)} aria-label={`Remove ${item.name}`}><X size={16} /></button>
                        </div>
                      </li>
                    )
                  })}
                </ul>
                <select
                  aria-label={`Add a stop to day ${day + 1}`}
                  className="mt-3 min-h-11 w-full rounded-lg border border-line bg-paper px-3 text-sm print:hidden"
                  value=""
                  onChange={(event) => {
                    const slug = event.currentTarget.value
                    if (!slug) return
                    setDraft((current) => addStop(current, slug, day))
                    setSelected(slug)
                  }}
                >
                  <option value="">Add a stop</option>
                  {available.map((item) => <option key={item.slug} value={item.slug}>{item.shortName ?? item.name}</option>)}
                </select>
              </li>
            ))}
          </ol>
          {saved.some((slug) => getDestination(slug) && !draft.days.some((day) => day.includes(slug))) && (
            <button type="button" className="btn-outline mr-2 mt-3 print:hidden" onClick={() => setDraft((current) => saved.reduce(appendStop, current))}>Add saved places</button>
          )}
          <button type="button" disabled={draft.days.length >= MAX_PLAN_DAYS} onClick={() => setDraft((current) => ({ ...current, days: [...current.days, []] }))} className="btn-outline mt-3 disabled:opacity-50 print:hidden"><Plus size={16} /> Add day</button>
          {items.some((item) => item.category === 'Treks') && <p className="mt-4 text-sm text-muted">Trek stops represent whole routes. Check the <Link className="font-semibold underline" to="/permits#safety">acclimatization and permit guide</Link> before assigning trekking days.</p>}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 print:static">
          <div className={`overflow-hidden rounded-token-xl border border-line bg-surface print:hidden ${showMobileMap ? '' : 'hidden lg:block'}`}>
            {pins.length ? (
              <WidgetBoundary label="The map" className="h-[21rem] lg:h-[26rem]">
                <Suspense fallback={<p className="p-4 text-sm text-muted">Loading map…</p>}>
                  <NepalMap places={pins} selectedSlug={selected} onSelect={setSelected} showTooltip colorByCategory={false} fullscreen={false} className="h-[21rem] lg:h-[26rem]" />
                </Suspense>
              </WidgetBoundary>
            ) : <p className="p-5 text-sm text-muted">Add a stop with a location to see it on the map.</p>}
            {chosen && <div className="flex flex-wrap items-center justify-between gap-2 p-3 text-sm">
              <span className="font-bold">Day {draft.days.findIndex((day) => day.includes(chosen.slug)) + 1} · {chosen.shortName ?? chosen.name}</span>
              <Link className="font-semibold underline" to={`/destinations/${chosen.slug}`}>View guide</Link>
            </div>}
          </div>
          <div className="rounded-token-xl border border-line bg-surface p-4 sm:p-5">
            <h2 className="font-display text-xl font-bold">Travelers &amp; entry fees</h2>
            <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
              <label className="min-w-0 font-semibold">Travelers
                <input type="number" min={1} max={99} value={draft.people} onChange={(event) => {
                  const people = Math.max(1, Math.min(99, Math.trunc(Number(event.currentTarget.value)) || 1))
                  setDraft((current) => ({ ...current, people }))
                }} className="mt-1 block w-full rounded-lg border border-line bg-paper p-2" />
              </label>
              <label className="min-w-0 font-semibold">Season
                <select value={draft.season} onChange={(event) => {
                  const season = event.currentTarget.value as PlanDraft['season']
                  setDraft((current) => ({ ...current, season }))
                }} className="mt-1 block w-full rounded-lg border border-line bg-paper p-2">
                  {SEASONS.map((season) => <option key={season}>{season}</option>)}
                </select>
              </label>
            </div>
            {draft.season === 'Flexible' && suggested && <p className="mt-2 text-xs text-muted">Suggested from catalog seasons: {suggested}</p>}
            {admission.length > 0 && (
              <div className="mt-4 rounded-lg border border-line bg-paper p-3">
                <label className="block text-sm font-semibold">Adult admission category
                  <select value={travelerCategory} onChange={(event) => setTravelerCategory(event.currentTarget.value as TravelerCategory | '')} className="mt-1 block w-full rounded-lg border border-line bg-surface p-2 text-sm">
                    <option value="">Select a category</option>
                    {travelerCategories.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
                  </select>
                </label>
                {travelerCategory && (
                  <dl className="mt-3 space-y-1 text-sm">
                    {admission.map((line) => (
                      <div className="flex justify-between gap-2" key={line.slug}>
                        <dt><a className="underline underline-offset-2" href={line.source} target="_blank" rel="noreferrer">{line.name}</a></dt>
                        <dd className="shrink-0">NPR {line[travelerCategory].toLocaleString('en-US')} each</dd>
                      </div>
                    ))}
                    <div className="flex justify-between gap-2 border-t border-line pt-2 font-bold">
                      <dt>Known entry fees for {draft.people}</dt>
                      <dd className="shrink-0">NPR {admissionTotal?.toLocaleString('en-US')}</dd>
                    </div>
                  </dl>
                )}
                <p className="mt-2 text-xs text-muted">One entry per listed stop. Select the category for your party. Mixed groups and children may pay different rates.</p>
              </div>
            )}
            <p className="mt-3 text-xs text-muted">Only official entry fees are shown. Rooms, transport and guides are priced by each provider.</p>
            <Link to="/prices" className="mt-2 inline-block text-sm font-bold underline underline-offset-2">What things cost</Link>
            <div className="mt-4 flex flex-wrap gap-2 print:hidden">
              {user && <button type="button" className="btn-outline disabled:opacity-50" disabled={!items.length || saving} onClick={saveAsTrip}>{saving ? 'Saving…' : 'Save as a trip'}</button>}
              <button type="button" className="btn-outline disabled:opacity-50" disabled={!items.length} onClick={() => window.print()}>Print itinerary</button>
            </div>
            {saveError && <p role="alert" className="mt-2 text-sm text-muted">{saveError}</p>}
          </div>
        </aside>
      </div>
    </div>
  )
}

/* "My trip" is one door for everyone: this planner. Signed-in travellers also
   see the trips they saved, each one tap away. */
function SavedTripsStrip() {
  const [trips, setTrips] = useState<Trip[] | null>(null)
  useEffect(() => {
    let alive = true
    listTrips().then((t) => alive && setTrips(t)).catch(() => alive && setTrips([]))
    return () => { alive = false }
  }, [])
  if (!trips?.length) return null
  return (
    <div className="mt-4 flex flex-wrap items-center gap-2">
      <span className="text-[12px] font-bold uppercase tracking-[0.12em] text-faint">Saved</span>
      {trips.slice(0, 4).map((t) => (
        <Link key={t.id} to={`/trips/${t.id}`} className="inline-flex min-h-9 items-center rounded-full border border-line bg-surface px-3.5 text-[13px] font-semibold text-ink-900 hover:border-brand-300">
          {t.title}
        </Link>
      ))}
      {trips.length > 4 && <Link to="/trips" className="text-[13px] font-bold text-brand-600">All {trips.length}</Link>}
    </div>
  )
}

/* Places hearted anywhere on the site, kept here so "My trip" is the one place
   for everything you keep. Storage is unchanged: still the same saved list. */
function SavedPlaces({ days, onAdd }: { days: string[][]; onAdd: (slug: string) => void }) {
  const { saved, toggle } = useWishlist()
  const places = saved.map(getDestination).filter((d): d is Destination => !!d)
  return (
    <section id="saved" aria-labelledby="saved-h" className="mt-5 scroll-mt-24 rounded-token-xl border border-line bg-surface p-4 sm:p-5 print:hidden">
      <h2 id="saved-h" className="flex items-center gap-2 font-display text-xl font-bold">
        <Heart size={18} className="text-brand-600" aria-hidden /> Saved places
        <span className="text-sm font-semibold text-muted">{places.length}</span>
      </h2>
      {places.length === 0 ? (
        <p className="mt-2 text-sm text-muted">
          Tap the heart on any place to keep it here.{' '}
          <Link to="/explore" className="font-semibold text-brand-700 underline">Browse places</Link>
        </p>
      ) : (
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {places.map((d) => {
            const inPlan = days.some((day) => day.includes(d.slug))
            return (
              <li key={d.slug} className="flex min-w-0 items-center gap-3 rounded-xl border border-line bg-paper p-2">
                <Picture src={smallPhoto(d.slug, 160, 120)} alt="" loading="lazy" className="h-11 w-14 shrink-0 rounded-md object-cover" />
                <Link to={`/destinations/${d.slug}`} className="min-w-0 flex-1 truncate text-[14px] font-semibold text-ink-900 hover:text-brand-700">
                  {d.shortName ?? d.name}
                </Link>
                {inPlan ? (
                  <span className="shrink-0 text-[12px] font-semibold text-muted">In your plan</span>
                ) : (
                  <button type="button" onClick={() => onAdd(d.slug)} className="btn-outline shrink-0 px-3 py-1.5 text-[12px]">
                    <Plus size={13} aria-hidden /> Add
                  </button>
                )}
                <button type="button" onClick={() => toggle(d.slug)} aria-label={`Remove ${d.shortName ?? d.name} from saved places`} className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-muted hover:bg-ink-900/5">
                  <X size={15} aria-hidden />
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
