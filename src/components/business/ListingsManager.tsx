import { useEffect, useMemo, useState } from 'react'
import { Package, Plus, RefreshCw, CalendarDays, Eye, EyeOff } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { listMyListings, type BusinessListing } from '@/lib/business'
import {
  listListingsForProviders, createListing, updateListing, deleteListing,
  EMPTY_LISTING, toListingDraft, slugify, centsToAmount,
  LISTING_TYPES, CURRENCIES, PRICING_UNITS, LISTING_STATUSES,
  type Listing, type ListingDraft,
} from '@/lib/listings'
import DeparturesEditor from '@/components/business/DeparturesEditor'
import ConfirmAction from '@/components/listings/ConfirmAction'

const input =
  'w-full rounded-lg border border-ink-900/12 bg-white px-3 py-2 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15'

export default function ListingsManager() {
  const { user } = useAuth()
  const [providers, setProviders] = useState<BusinessListing[]>([])
  const [rows, setRows] = useState<Listing[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [editing, setEditing] = useState<{ id?: string; draft: ListingDraft } | null>(null)
  const [openDates, setOpenDates] = useState<string | null>(null)

  const providerById = useMemo(() => new Map(providers.map((p) => [p.id, p])), [providers])

  async function load() {
    if (!user) return
    setLoading(true)
    try {
      const mine = await listMyListings(user.id)
      setProviders(mine)
      setRows(await listListingsForProviders(mine.map((m) => m.id)))
      setError(null)
    } catch (e) {
      setError(String((e as Error).message ?? e))
    }
    setLoading(false)
  }
  useEffect(() => {
    void load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id])

  async function save() {
    if (!editing) return
    const result = editing.id ? await updateListing(editing.id, editing.draft) : await createListing(editing.draft)
    if (result.error) return setError(result.error)
    setEditing(null)
    void load()
  }

  async function remove(id: string) {
    const { error } = await deleteListing(id)
    if (error) setError(error)
    else void load()
  }

  function startNew() {
    const firstVerified = providers.find((p) => p.status === 'verified')
    setEditing({ draft: { ...EMPTY_LISTING, provider_id: firstVerified?.id ?? providers[0]?.id ?? '' } })
  }

  if (loading) return <p className="text-sm text-ink-400">Loading your products…</p>

  const hasVerified = providers.some((p) => p.status === 'verified')

  return (
    <div className="space-y-4">
      {error && <Err msg={error} onRetry={load} />}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-ink-500">
          List the tours, treks and experiences travellers can book, with real dates and prices.
          A product goes live only once it is <span className="font-semibold">published</span> and its
          business is <span className="font-semibold text-emerald-600">verified</span>.
        </p>
        {!editing && providers.length > 0 && (
          <button onClick={startNew} className="btn-primary inline-flex shrink-0 items-center gap-1.5 text-sm">
            <Plus size={15} /> Add product
          </button>
        )}
      </div>

      {providers.length === 0 && (
        <div className="rounded-xl border border-dashed border-ink-900/15 bg-white p-6 text-center sm:p-10">
          <Package size={26} className="mx-auto text-ink-300" />
          <p className="mt-3 text-sm font-semibold text-ink-700">Add your business first</p>
          <p className="mt-1 text-sm text-ink-500">
            Create a business under “My listings”, then add bookable products here once it is verified.
          </p>
        </div>
      )}

      {providers.length > 0 && !hasVerified && !editing && (
        <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          None of your businesses are verified yet. You can draft products now; they will go live once a
          business is verified and the product is published.
        </p>
      )}

      {editing && (
        <ListingForm
          value={editing.draft}
          isNew={!editing.id}
          providers={providers}
          onChange={(draft) => setEditing({ ...editing, draft })}
          onSave={save}
          onCancel={() => setEditing(null)}
        />
      )}

      {rows.length === 0 && !editing && providers.length > 0 ? (
        <div className="rounded-xl border border-dashed border-ink-900/15 bg-white p-6 text-center sm:p-10">
          <Package size={26} className="mx-auto text-ink-300" />
          <p className="mt-3 text-sm font-semibold text-ink-700">No products yet</p>
          <p className="mt-1 text-sm text-ink-500">Add your first tour, trek or experience with a price and dates.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {rows.map((l) => {
            const provider = providerById.get(l.provider_id)
            const live = l.status === 'published' && provider?.status === 'verified'
            return (
              <div key={l.id} className="rounded-xl border border-ink-900/10 bg-white p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 grow basis-60">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="min-w-0 font-semibold text-ink-900">{l.title}</h3>
                      <VisibilityPill live={!!live} status={l.status} />
                    </div>
                    <p className="mt-1 text-sm text-ink-500">
                      {l.type} · {provider?.name ?? 'unknown business'} · {l.currency} {centsToAmount(l.base_price_cents)} {l.pricing_unit.replace('_', ' ')}
                      {l.location ? ` · ${l.location}` : ''}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => setOpenDates(openDates === l.id ? null : l.id)}
                      aria-expanded={openDates === l.id}
                      className="btn-outline inline-flex items-center gap-1.5 px-3 text-sm"
                    >
                      <CalendarDays size={14} /> Dates
                    </button>
                    <button onClick={() => setEditing({ id: l.id, draft: toListingDraft(l) })} className="btn-ghost px-3 text-sm">Edit</button>
                    <ConfirmAction
                      question={`Permanently delete “${l.title}” and all its dates?`}
                      confirmLabel="Delete product"
                      onConfirm={() => remove(l.id)}
                      title="Delete"
                      aria-label={`Delete ${l.title}`}
                      className="btn-ghost px-3 text-sm text-red-600 hover:bg-red-50"
                    >
                      Delete
                    </ConfirmAction>
                  </div>
                </div>
                {openDates === l.id && (
                  <div className="mt-4 border-t border-ink-900/10 pt-4">
                    <DeparturesEditor listingId={l.id} currency={l.currency} />
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

function VisibilityPill({ live, status }: { live: boolean; status: string }) {
  if (live)
    return <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-700"><Eye size={13} /> Live</span>
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-ink-900/5 px-2.5 py-1 text-xs font-semibold text-ink-500">
      <EyeOff size={13} /> {status === 'published' ? 'Published · awaiting verification' : status}
    </span>
  )
}

function ListingForm({
  value, isNew, providers, onChange, onSave, onCancel,
}: {
  value: ListingDraft
  isNew: boolean
  providers: BusinessListing[]
  onChange: (d: ListingDraft) => void
  onSave: () => void
  onCancel: () => void
}) {
  const set = (k: keyof ListingDraft, v: string) => onChange({ ...value, [k]: v })
  const slugPreview = value.slug.trim() || slugify(value.title)
  return (
    <div className="rounded-xl border border-brand-200 bg-brand-50/30 p-4">
      <h3 className="font-semibold text-ink-900">{isNew ? 'New product' : 'Edit product'}</h3>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <L label="Business">
          <select className={input} value={value.provider_id} onChange={(e) => set('provider_id', e.target.value)}>
            <option value="">Select a business…</option>
            {providers.map((p) => (
              <option key={p.id} value={p.id}>{p.name}{p.status !== 'verified' ? ` (${p.status})` : ''}</option>
            ))}
          </select>
        </L>
        <L label="Type">
          <select className={input} value={value.type} onChange={(e) => set('type', e.target.value as ListingDraft['type'])}>
            {LISTING_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </L>
        <L label="Title">
          <input className={input} value={value.title} onChange={(e) => set('title', e.target.value)} placeholder="e.g. Everest Base Camp Trek — 14 days" />
        </L>
        <L label="URL slug">
          <input className={input} value={value.slug} onChange={(e) => set('slug', e.target.value)} placeholder={slugPreview || 'auto from title'} />
        </L>
        <L label="Location">
          <input className={input} value={value.location} onChange={(e) => set('location', e.target.value)} placeholder="e.g. Khumbu, Solukhumbu" />
        </L>
        <L label="Duration (days)">
          <input inputMode="numeric" className={input} value={value.duration_days} onChange={(e) => set('duration_days', e.target.value)} />
        </L>
        <L label="Currency">
          <select className={input} value={value.currency} onChange={(e) => set('currency', e.target.value as ListingDraft['currency'])}>
            {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </L>
        <L label="Base price">
          <input inputMode="decimal" className={input} value={value.base_price} onChange={(e) => set('base_price', e.target.value)} placeholder="e.g. 1450" />
        </L>
        <L label="Pricing unit">
          <select className={input} value={value.pricing_unit} onChange={(e) => set('pricing_unit', e.target.value as ListingDraft['pricing_unit'])}>
            {PRICING_UNITS.map((u) => <option key={u} value={u}>{u.replace('_', ' ')}</option>)}
          </select>
        </L>
        <L label="Max guests">
          <input inputMode="numeric" className={input} value={value.max_guests} onChange={(e) => set('max_guests', e.target.value)} />
        </L>
      </div>
      <div className="mt-4 grid gap-4">
        <L label="Summary (shown in listings, ≤300 chars)">
          <input className={input} maxLength={300} value={value.summary} onChange={(e) => set('summary', e.target.value)} />
        </L>
        <L label="Description">
          <textarea className={`${input} resize-y`} rows={4} value={value.description} onChange={(e) => set('description', e.target.value)} />
        </L>
        <L label="Cover image URL (https — use a real, licensed photo you own the rights to)">
          <input className={input} value={value.cover_url} onChange={(e) => set('cover_url', e.target.value)} placeholder="https://…" />
        </L>
        <L label="Status">
          <select className={input} value={value.status} onChange={(e) => set('status', e.target.value as ListingDraft['status'])}>
            {LISTING_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </L>
      </div>
      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <button onClick={onSave} disabled={!value.title.trim() || !value.provider_id} className="btn-primary text-sm disabled:opacity-50">
          {isNew ? 'Create product' : 'Save changes'}
        </button>
        <button onClick={onCancel} className="btn-ghost text-sm">Cancel</button>
      </div>
      <p className="mt-2 text-xs text-ink-500">
        Prices are set by you and charged at booking. NepalBuddy adds its commission on top at checkout.
      </p>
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

function Err({ msg, onRetry }: { msg: string; onRetry: () => void }) {
  return (
    <div role="alert" className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
      <span>{msg}</span>
      <button onClick={onRetry} className="inline-flex items-center gap-1 font-semibold"><RefreshCw size={13} /> Retry</button>
    </div>
  )
}
