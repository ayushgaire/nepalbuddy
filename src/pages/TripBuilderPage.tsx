import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import {
  ArrowLeft, Plus, ChevronUp, ChevronDown, Calendar, Users, Wallet,
  Share2, Copy, Check, Loader2, Search, MapPin, X,
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import SmartImage from '@/components/SmartImage'
import {
  getTrip, updateTrip, setTripShared,
  listTripItems, addTripItem, updateTripItem, removeTripItem,
  type Trip, type TripItem,
} from '@/lib/trips'
import { resolveItem, catalog, estimateBudget, kindLabel, type ItemKind, type CatalogItem } from '@/lib/catalog'
import Seo from '@/components/Seo'

const KINDS: ItemKind[] = ['destination', 'hotel', 'activity']

function nextPos(group: TripItem[]): number {
  return group.length ? Math.max(...group.map((g) => g.position)) + 1 : 0
}

export default function TripBuilderPage() {
  const { id = '' } = useParams()
  const { user, loading } = useAuth()

  const [trip, setTrip] = useState<Trip | null>(null)
  const [items, setItems] = useState<TripItem[]>([])
  const [status, setStatus] = useState<'loading' | 'ready' | 'notfound'>('loading')
  const [error, setError] = useState<string | null>(null)
  const [dayCount, setDayCount] = useState(1)

  useEffect(() => {
    if (!user) return
    let cancelled = false
    ;(async () => {
      try {
        const t = await getTrip(id)
        if (!t) {
          if (!cancelled) setStatus('notfound')
          return
        }
        const its = await listTripItems(id)
        if (cancelled) return
        setTrip(t)
        setItems(its)
        const maxDay = its.reduce((m, i) => (i.day_index !== null ? Math.max(m, i.day_index) : m), -1)
        setDayCount(Math.max(1, maxDay + 1))
        setStatus('ready')
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : 'Could not load this trip.')
          setStatus('notfound')
        }
      }
    })()
    return () => {
      cancelled = true
    }
  }, [id, user])

  if (loading) return <div className="container-px py-24 text-center text-ink-400">Loading…</div>
  if (!user) return <Navigate to="/auth/login" replace />
  if (status === 'loading') return <div className="container-px py-24 text-center text-ink-400">Loading trip…</div>
  if (status === 'notfound' || !trip) {
    return (
      <div className="container-px py-24 text-center">
        <p className="text-ink-500">{error ?? "This trip doesn't exist, or it isn't yours."}</p>
        <Link to="/trips" className="btn-outline mt-5 inline-flex px-5 py-2.5">
          <ArrowLeft size={16} /> Back to your trips
        </Link>
      </div>
    )
  }

  // ── trip meta
  async function patchTrip(patch: Partial<Pick<Trip, 'title' | 'start_date' | 'party_size' | 'notes'>>) {
    setTrip((t) => (t ? { ...t, ...patch } : t))
    try {
      await updateTrip(id, patch)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save.')
    }
  }

  // ── items
  async function addItem(ci: CatalogItem) {
    const bucket = items.filter((i) => i.day_index === null)
    try {
      const row = await addTripItem(id, { kind: ci.kind, slug: ci.slug, day_index: null, position: nextPos(bucket) })
      setItems((prev) => [...prev, row])
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not add that.')
    }
  }

  async function remove(itemId: string) {
    try {
      await removeTripItem(itemId)
      setItems((prev) => prev.filter((i) => i.id !== itemId))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not remove that.')
    }
  }

  async function moveToDay(item: TripItem, dayIndex: number | null) {
    const target = items.filter((i) => i.day_index === dayIndex && i.id !== item.id)
    const pos = nextPos(target)
    setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, day_index: dayIndex, position: pos } : i)))
    try {
      await updateTripItem(item.id, { day_index: dayIndex, position: pos })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not move that.')
    }
  }

  async function reorder(item: TripItem, dir: 'up' | 'down') {
    const group = items
      .filter((i) => i.day_index === item.day_index)
      .sort((a, b) => a.position - b.position)
    const idx = group.findIndex((g) => g.id === item.id)
    const j = dir === 'up' ? idx - 1 : idx + 1
    if (j < 0 || j >= group.length) return
    const a = group[idx]
    const b = group[j]
    setItems((prev) =>
      prev.map((i) =>
        i.id === a.id ? { ...i, position: b.position } : i.id === b.id ? { ...i, position: a.position } : i,
      ),
    )
    try {
      await Promise.all([
        updateTripItem(a.id, { position: b.position }),
        updateTripItem(b.id, { position: a.position }),
      ])
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not reorder.')
    }
  }

  const unscheduled = items
    .filter((i) => i.day_index === null)
    .sort((a, b) => a.position - b.position)
  const days = Array.from({ length: dayCount }, (_, d) => ({
    index: d,
    items: items.filter((i) => i.day_index === d).sort((a, b) => a.position - b.position),
  }))

  return (
    <div className="pt-16">
      <Seo title={trip.title} noindex />
      <div className="border-b border-ink-900/[0.07] bg-white">
        <div className="container-px py-6">
          <Link to="/trips" className="inline-flex items-center gap-1 text-sm font-semibold text-ink-500 hover:text-brand-600">
            <ArrowLeft size={15} /> Your trips
          </Link>
          <input
            value={trip.title}
            onChange={(e) => setTrip((t) => (t ? { ...t, title: e.target.value } : t))}
            onBlur={(e) => patchTrip({ title: e.target.value.trim() || 'My Nepal trip' })}
            className="mt-3 w-full max-w-xl rounded-lg border border-transparent bg-transparent font-display text-3xl font-bold text-ink-900 hover:border-ink-900/10 focus:border-brand-400 focus:bg-white focus:outline-none"
            aria-label="Trip title"
          />
        </div>
      </div>

      <div className="container-px grid gap-8 py-8 lg:grid-cols-[1fr_320px]">
        {/* Itinerary */}
        <div className="space-y-5">
          {error && (
            <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
          )}

          {days.map((day) => (
            <DayColumn
              key={day.index}
              label={`Day ${day.index + 1}`}
              items={day.items}
              dayCount={dayCount}
              currentDay={day.index}
              onMoveToDay={moveToDay}
              onReorder={reorder}
              onRemove={remove}
            />
          ))}

          <button
            onClick={() => setDayCount((n) => n + 1)}
            className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-ink-900/15 py-3 text-sm font-semibold text-ink-500 hover:border-brand-400 hover:text-brand-600"
          >
            <Plus size={16} /> Add a day
          </button>

          <DayColumn
            label="Not scheduled yet"
            muted
            items={unscheduled}
            dayCount={dayCount}
            currentDay={null}
            onMoveToDay={moveToDay}
            onReorder={reorder}
            onRemove={remove}
          />

          <AddPlaces existing={items} onAdd={addItem} />
        </div>

        {/* Sidebar */}
        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <TripMeta trip={trip} onPatch={patchTrip} />
          <BudgetCard items={items} partySize={trip.party_size} />
          <ShareCard trip={trip} onChange={(tk) => setTrip((t) => (t ? { ...t, share_token: tk } : t))} />
        </aside>
      </div>
    </div>
  )
}

/* ─────────────────────────── Day column ─────────────────────────── */

function DayColumn({
  label, items, muted, dayCount, currentDay, onMoveToDay, onReorder, onRemove,
}: {
  label: string
  items: TripItem[]
  muted?: boolean
  dayCount: number
  currentDay: number | null
  onMoveToDay: (item: TripItem, dayIndex: number | null) => void
  onReorder: (item: TripItem, dir: 'up' | 'down') => void
  onRemove: (id: string) => void
}) {
  return (
    <div className={`rounded-2xl border p-4 ${muted ? 'border-dashed border-ink-900/15 bg-[#faf8f5]' : 'border-ink-900/[0.07] bg-white shadow-card'}`}>
      <h3 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-ink-500">
        {label}
        <span className="rounded-full bg-ink-900/5 px-2 py-0.5 text-[11px] font-semibold text-ink-500">{items.length}</span>
      </h3>
      {items.length === 0 ? (
        <p className="py-2 text-sm text-ink-400">{muted ? 'Added places with no day land here.' : 'Nothing planned — move a place here.'}</p>
      ) : (
        <ul className="space-y-2">
          {items.map((it, i) => (
            <ItemRow
              key={it.id}
              item={it}
              first={i === 0}
              last={i === items.length - 1}
              dayCount={dayCount}
              currentDay={currentDay}
              onMoveToDay={onMoveToDay}
              onReorder={onReorder}
              onRemove={onRemove}
            />
          ))}
        </ul>
      )}
    </div>
  )
}

function ItemRow({
  item, first, last, dayCount, currentDay, onMoveToDay, onReorder, onRemove,
}: {
  item: TripItem
  first: boolean
  last: boolean
  dayCount: number
  currentDay: number | null
  onMoveToDay: (item: TripItem, dayIndex: number | null) => void
  onReorder: (item: TripItem, dir: 'up' | 'down') => void
  onRemove: (id: string) => void
}) {
  const ci = resolveItem(item.kind, item.slug)
  if (!ci) return null
  return (
    <li className="flex items-center gap-3 rounded-xl border border-ink-900/[0.06] bg-white p-2.5">
      <SmartImage src={ci.image} alt={ci.name} gradient={ci.gradient} className="h-14 w-20 shrink-0 rounded-lg" />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-ink-900/5 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-ink-500">
            {kindLabel(item.kind)}
          </span>
        </div>
        {ci.href ? (
          <Link to={ci.href} className="mt-0.5 block truncate font-semibold text-ink-900 hover:text-brand-600">
            {ci.name}
          </Link>
        ) : (
          <span className="mt-0.5 block truncate font-semibold text-ink-900">{ci.name}</span>
        )}
        <p className="flex items-center gap-1 truncate text-xs text-ink-400">
          <MapPin size={11} /> {ci.sub}
        </p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1.5">
        <div className="flex gap-0.5">
          <button
            onClick={() => onReorder(item, 'up')}
            disabled={first}
            aria-label="Move up"
            className="grid h-6 w-6 place-items-center rounded text-ink-400 hover:bg-ink-900/5 disabled:opacity-30"
          >
            <ChevronUp size={15} />
          </button>
          <button
            onClick={() => onReorder(item, 'down')}
            disabled={last}
            aria-label="Move down"
            className="grid h-6 w-6 place-items-center rounded text-ink-400 hover:bg-ink-900/5 disabled:opacity-30"
          >
            <ChevronDown size={15} />
          </button>
          <button
            onClick={() => onRemove(item.id)}
            aria-label="Remove"
            className="grid h-6 w-6 place-items-center rounded text-ink-400 hover:bg-red-50 hover:text-red-500"
          >
            <X size={15} />
          </button>
        </div>
        <select
          value={currentDay === null ? 'none' : String(currentDay)}
          onChange={(e) => onMoveToDay(item, e.target.value === 'none' ? null : Number(e.target.value))}
          className="rounded-lg border border-ink-900/10 bg-white px-2 py-1 text-xs text-ink-600 focus:border-brand-400 focus:outline-none"
          aria-label="Assign to day"
        >
          <option value="none">Unscheduled</option>
          {Array.from({ length: dayCount }, (_, d) => (
            <option key={d} value={d}>
              Day {d + 1}
            </option>
          ))}
        </select>
      </div>
    </li>
  )
}

/* ─────────────────────────── Add places ─────────────────────────── */

function AddPlaces({ existing, onAdd }: { existing: TripItem[]; onAdd: (ci: CatalogItem) => void }) {
  const [tab, setTab] = useState<ItemKind>('destination')
  const [q, setQ] = useState('')

  const inTrip = useMemo(
    () => new Set(existing.map((i) => `${i.kind}:${i.slug}`)),
    [existing],
  )

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return catalog[tab].filter(
      (c) => !needle || c.name.toLowerCase().includes(needle) || c.sub.toLowerCase().includes(needle),
    )
  }, [tab, q])

  return (
    <div className="rounded-2xl border border-ink-900/[0.07] bg-white p-4 shadow-card">
      <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-ink-500">Add places</h3>
      <div className="mb-3 flex flex-wrap gap-2">
        {KINDS.map((k) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            className={`rounded-full border px-3.5 py-1.5 text-sm font-semibold transition ${
              tab === k ? 'border-brand-500 bg-brand-500 text-white' : 'border-ink-900/10 bg-white text-ink-600 hover:border-ink-900/25'
            }`}
          >
            {kindLabel(k)}s
          </button>
        ))}
      </div>
      <div className="relative mb-3">
        <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={`Search ${kindLabel(tab).toLowerCase()}s…`}
          className="w-full rounded-xl border border-ink-900/10 bg-[#faf8f5] py-2.5 pl-9 pr-3 text-sm focus:border-brand-400 focus:outline-none"
        />
      </div>
      <ul className="max-h-80 space-y-1.5 overflow-y-auto pr-1">
        {list.map((c) => {
          const added = inTrip.has(`${c.kind}:${c.slug}`)
          return (
            <li key={`${c.kind}:${c.slug}`} className="flex items-center gap-3 rounded-xl p-1.5 hover:bg-ink-900/[0.03]">
              <SmartImage src={c.image} alt={c.name} gradient={c.gradient} className="h-11 w-16 shrink-0 rounded-lg" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-ink-900">{c.name}</p>
                <p className="truncate text-xs text-ink-400">{c.sub}</p>
              </div>
              <button
                onClick={() => onAdd(c)}
                disabled={added}
                className="shrink-0 rounded-full border border-ink-900/10 px-3 py-1.5 text-xs font-semibold text-ink-700 transition hover:border-brand-400 hover:text-brand-600 disabled:opacity-40"
              >
                {added ? 'Added' : 'Add'}
              </button>
            </li>
          )
        })}
        {list.length === 0 && <li className="py-6 text-center text-sm text-ink-400">No matches.</li>}
      </ul>
    </div>
  )
}

/* ─────────────────────────── Sidebar cards ─────────────────────────── */

function TripMeta({
  trip, onPatch,
}: {
  trip: Trip
  onPatch: (patch: Partial<Pick<Trip, 'title' | 'start_date' | 'party_size' | 'notes'>>) => void
}) {
  const [notes, setNotes] = useState(trip.notes ?? '')
  return (
    <div className="card p-5">
      <h2 className="font-display text-lg font-bold text-ink-900">Trip details</h2>
      <div className="mt-4 space-y-4">
        <label className="block">
          <span className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-ink-600">
            <Calendar size={13} /> Start date (optional)
          </span>
          <input
            type="date"
            value={trip.start_date ?? ''}
            onChange={(e) => onPatch({ start_date: e.target.value || null })}
            className="w-full rounded-xl border border-ink-900/10 bg-[#faf8f5] px-3 py-2.5 text-sm focus:border-brand-400 focus:outline-none"
          />
        </label>
        <label className="block">
          <span className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-ink-600">
            <Users size={13} /> Travellers
          </span>
          <input
            type="number"
            min={1}
            max={50}
            value={trip.party_size}
            onChange={(e) => onPatch({ party_size: Math.min(50, Math.max(1, Number(e.target.value) || 1)) })}
            className="w-full rounded-xl border border-ink-900/10 bg-[#faf8f5] px-3 py-2.5 text-sm focus:border-brand-400 focus:outline-none"
          />
        </label>
        <label className="block">
          <span className="mb-1 text-xs font-semibold text-ink-600">Notes</span>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            onBlur={() => onPatch({ notes: notes.trim() || null })}
            rows={3}
            placeholder="Flights, who's coming, must-dos…"
            className="w-full resize-none rounded-xl border border-ink-900/10 bg-[#faf8f5] px-3 py-2.5 text-sm focus:border-brand-400 focus:outline-none"
          />
        </label>
      </div>
    </div>
  )
}

function BudgetCard({ items, partySize }: { items: TripItem[]; partySize: number }) {
  const resolved = useMemo(
    () => items.map((i) => resolveItem(i.kind, i.slug)).filter((x): x is CatalogItem => x !== null),
    [items],
  )
  const b = useMemo(() => estimateBudget(resolved), [resolved])

  return (
    <div className="card p-5">
      <h2 className="font-display flex items-center gap-2 text-lg font-bold text-ink-900">
        <Wallet size={17} /> Rough budget
      </h2>
      {!b.hasAny ? (
        <p className="mt-3 text-sm text-ink-400">Add a trek or hotel to see an indicative estimate.</p>
      ) : (
        <dl className="mt-4 space-y-2.5 text-sm">
          <Row label="Trek days" value={b.nights.min ? `${b.nights.min}–${b.nights.max}` : '—'} />
          <Row
            label="Land cost / person"
            value={b.perPerson.max ? `$${b.perPerson.min}–$${b.perPerson.max}` : '—'}
          />
          <Row
            label={`Total (${partySize} ${partySize === 1 ? 'person' : 'people'})`}
            value={b.perPerson.max ? `$${b.perPerson.min * partySize}–$${b.perPerson.max * partySize}` : '—'}
            strong
          />
          {b.hotelNightly > 0 && (
            <Row label="Hotel rates (per night)" value={`$${b.hotelNightly} total`} />
          )}
        </dl>
      )}
      <p className="mt-3 text-[11px] leading-relaxed text-ink-400">
        Indicative land-cost estimate from published figures (permits, lodging, food, guide on treks).
        Hotel nights aren't assumed. Excludes flights &amp; gear. Not a quote — request one from a verified operator.
      </p>
    </div>
  )
}

function ShareCard({ trip, onChange }: { trip: Trip; onChange: (token: string | null) => void }) {
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)
  const link = trip.share_token ? `${window.location.origin}/trip/${trip.share_token}` : null

  async function toggle() {
    setBusy(true)
    try {
      const tk = await setTripShared(trip.id, !trip.share_token)
      onChange(tk)
    } finally {
      setBusy(false)
    }
  }

  async function copy() {
    if (!link) return
    await navigator.clipboard.writeText(link)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div className="card p-5">
      <h2 className="font-display flex items-center gap-2 text-lg font-bold text-ink-900">
        <Share2 size={17} /> Share
      </h2>
      {link ? (
        <div className="mt-3 space-y-2">
          <div className="flex items-center gap-2">
            <input
              readOnly
              value={link}
              className="min-w-0 flex-1 rounded-lg border border-ink-900/10 bg-[#faf8f5] px-2.5 py-2 text-xs text-ink-600"
            />
            <button onClick={copy} aria-label="Copy link" className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-ink-900/10 text-ink-600 hover:border-brand-400 hover:text-brand-600">
              {copied ? <Check size={16} className="text-emerald-600" /> : <Copy size={16} />}
            </button>
          </div>
          <p className="text-[11px] text-ink-400">Anyone with this link can view (not edit) your itinerary.</p>
          <button onClick={toggle} disabled={busy} className="text-xs font-semibold text-red-600 hover:underline disabled:opacity-50">
            Stop sharing
          </button>
        </div>
      ) : (
        <div className="mt-3">
          <button onClick={toggle} disabled={busy} className="btn-outline w-full py-2.5 disabled:opacity-60">
            {busy ? <Loader2 size={16} className="animate-spin" /> : <Share2 size={16} />}
            Create share link
          </button>
          <p className="mt-2 text-[11px] text-ink-400">Makes a read-only link you can send. Turn it off any time.</p>
        </div>
      )}
    </div>
  )
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <dt className="text-ink-500">{label}</dt>
      <dd className={strong ? 'font-display text-lg font-bold text-brand-600' : 'font-semibold text-ink-800'}>{value}</dd>
    </div>
  )
}
