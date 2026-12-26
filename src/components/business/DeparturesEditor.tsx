import { useEffect, useState } from 'react'
import { Plus, Trash2, RefreshCw, CalendarDays } from 'lucide-react'
import {
  listDepartures, createDeparture, updateDeparture, deleteDeparture,
  EMPTY_DEPARTURE, toDepartureDraft, centsToAmount,
  DEPARTURE_STATUSES, type ListingDeparture, type DepartureDraft, type Currency,
} from '@/lib/listings'
import ConfirmAction from '@/components/listings/ConfirmAction'

const input =
  'w-full rounded-lg border border-ink-900/12 bg-white px-3 py-2 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15'

interface Props {
  listingId: string
  currency: Currency
}

export default function DeparturesEditor({ listingId, currency }: Props) {
  const [rows, setRows] = useState<ListingDeparture[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [editing, setEditing] = useState<{ id?: string; draft: DepartureDraft } | null>(null)

  async function load() {
    setLoading(true)
    try {
      setRows(await listDepartures(listingId))
      setError(null)
    } catch (e) {
      setError(String((e as Error).message ?? e))
    }
    setLoading(false)
  }
  useEffect(() => {
    void load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listingId])

  async function save() {
    if (!editing) return
    const result = editing.id
      ? await updateDeparture(editing.id, editing.draft)
      : await createDeparture(listingId, editing.draft)
    if (result.error) return setError(result.error)
    setEditing(null)
    void load()
  }

  async function remove(id: string) {
    const { error } = await deleteDeparture(id)
    if (error) setError(error)
    else void load()
  }

  if (loading) return <p className="text-sm text-ink-400">Loading dates…</p>

  return (
    <div className="space-y-3">
      {error && (
        <div role="alert" className="flex items-center justify-between gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <span>{error}</span>
          <button onClick={load} className="inline-flex items-center gap-1 font-semibold"><RefreshCw size={13} /> Retry</button>
        </div>
      )}

      {rows.length === 0 && !editing ? (
        <p className="text-sm text-ink-500">No departure dates yet. Add the dates travellers can book.</p>
      ) : (
        <ul className="space-y-2">
          {rows.map((d) => (
            <li key={d.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-ink-900/10 bg-white p-3">
              <div className="min-w-0">
                <p className="flex items-center gap-1.5 text-sm font-semibold text-ink-900">
                  <CalendarDays size={14} className="text-brand-600" />
                  {d.starts_on}{d.ends_on ? ` → ${d.ends_on}` : ''}
                </p>
                <p className="mt-0.5 text-xs text-ink-500">
                  {d.price_cents != null ? `${currency} ${centsToAmount(d.price_cents)}` : 'base price'}
                  {' · '}{d.seats_booked}/{d.seats_total} seats booked
                  {d.status !== 'open' ? ` · ${d.status}` : ''}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => setEditing({ id: d.id, draft: toDepartureDraft(d) })} className="btn-ghost px-3 text-xs">Edit</button>
                <ConfirmAction
                  question={`Remove the ${d.starts_on} departure?`}
                  confirmLabel="Remove date"
                  onConfirm={() => remove(d.id)}
                  title="Remove"
                  aria-label={`Remove ${d.starts_on} departure`}
                  className="grid h-9 w-9 place-items-center rounded-full text-red-600 hover:bg-red-50"
                >
                  <Trash2 size={14} />
                </ConfirmAction>
              </div>
            </li>
          ))}
        </ul>
      )}

      {editing ? (
        <DepartureForm
          value={editing.draft}
          currency={currency}
          onChange={(draft) => setEditing({ ...editing, draft })}
          onSave={save}
          onCancel={() => setEditing(null)}
        />
      ) : (
        <button onClick={() => setEditing({ draft: { ...EMPTY_DEPARTURE } })} className="btn-outline inline-flex items-center gap-1.5 px-3 text-sm">
          <Plus size={14} /> Add departure date
        </button>
      )}
    </div>
  )
}

function DepartureForm({
  value, currency, onChange, onSave, onCancel,
}: {
  value: DepartureDraft
  currency: Currency
  onChange: (d: DepartureDraft) => void
  onSave: () => void
  onCancel: () => void
}) {
  const set = (k: keyof DepartureDraft, v: string) => onChange({ ...value, [k]: v })
  return (
    <div className="rounded-lg border border-brand-200 bg-brand-50/30 p-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <L label="Start date">
          <input type="date" className={input} value={value.starts_on} onChange={(e) => set('starts_on', e.target.value)} />
        </L>
        <L label="End date (optional)">
          <input type="date" className={input} value={value.ends_on} onChange={(e) => set('ends_on', e.target.value)} />
        </L>
        <L label={`Price override (${currency}, optional)`}>
          <input inputMode="decimal" className={input} value={value.price} onChange={(e) => set('price', e.target.value)} placeholder="leave blank for base price" />
        </L>
        <L label="Seats available">
          <input inputMode="numeric" className={input} value={value.seats_total} onChange={(e) => set('seats_total', e.target.value)} />
        </L>
        <L label="Status">
          <select className={input} value={value.status} onChange={(e) => set('status', e.target.value as DepartureDraft['status'])}>
            {DEPARTURE_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </L>
      </div>
      <div className="mt-3 flex gap-2">
        <button onClick={onSave} disabled={!value.starts_on} className="btn-primary text-sm disabled:opacity-50">Save date</button>
        <button onClick={onCancel} className="btn-ghost text-sm">Cancel</button>
      </div>
    </div>
  )
}

function L({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold text-ink-600">{label}</span>
      {children}
    </label>
  )
}
