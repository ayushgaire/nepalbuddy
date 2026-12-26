import BookingRequests from '@/components/listings/BookingRequests'
import ConfirmAction from '@/components/listings/ConfirmAction'
import ListingsManager from '@/components/business/ListingsManager'
import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import {
  Store, Inbox, Plus, Trash2, RefreshCw, Building2, Clock, CheckCircle2, XCircle, Package,
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { INQUIRY_STATUSES, PROVIDER_TYPES, type ProviderType } from '@/lib/admin'
import {
  listMyListings, createMyListing, updateMyListing, deleteMyListing, setBookingRequestsEnabled, type BusinessListing,
  listListingInquiries, setListingInquiryStatus,
  EMPTY_LISTING, toListingDraft, type ListingDraft, type ListingInquiry,
} from '@/lib/business'

const input =
  'w-full rounded-lg border border-ink-900/12 bg-white px-3 py-2 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15'

export default function BusinessPage() {
  const { user, loading, isBusiness, isAdmin } = useAuth()
  const [tab, setTab] = useState<'listings' | 'products' | 'inquiries' | 'bookings'>('listings')

  if (loading) return <div className="container-px py-24 text-center text-ink-400">Loading…</div>
  if (!user) return <Navigate to="/auth/login" replace />
  if (!isBusiness && !isAdmin) return <BusinessOnly />

  return (
    <div className="container-px mx-auto max-w-5xl break-words pb-8 pt-24 sm:pb-12 sm:pt-28">
      <div className="flex items-center gap-2">
        <Building2 size={22} className="shrink-0 text-brand-600" />
        <h1 className="font-display text-2xl font-bold text-ink-900 sm:text-3xl">Business dashboard</h1>
      </div>
      <p className="mt-1 text-sm text-ink-500">
        List your agency, hotel or activity and manage the booking requests travellers send you.
      </p>

      <div role="group" aria-label="Dashboard sections" className="mt-6 grid grid-cols-2 border-b border-ink-900/10 sm:flex sm:gap-2">
        <TabBtn active={tab === 'listings'} onClick={() => setTab('listings')} icon={Store} label="My listings" />
        <TabBtn active={tab === 'products'} onClick={() => setTab('products')} icon={Package} label="Products" />
        <TabBtn active={tab === 'inquiries'} onClick={() => setTab('inquiries')} icon={Inbox} label="Inquiries" />
        <TabBtn active={tab === 'bookings'} onClick={() => setTab('bookings')} icon={CheckCircle2} label="Bookings" />
      </div>
      <div className="mt-6">
        {tab === 'listings' && <ListingsPanel />}
        {tab === 'products' && <ListingsManager />}
        {tab === 'inquiries' && <InquiriesPanel />}
        {tab === 'bookings' && <BookingRequests key={user.id} userId={user.id} inbox />}
      </div>
    </div>
  )
}

function BusinessOnly() {
  return (
    <div className="container-px mx-auto max-w-lg py-24 text-center">
      <Building2 size={32} className="mx-auto text-ink-300" />
      <h1 className="mt-4 font-display text-2xl font-bold text-ink-900">For business accounts</h1>
      <p className="mt-2 text-ink-500">
        The dashboard is for agencies, hotels and activity operators. Create a business account to list
        your service and receive booking requests.
      </p>
      <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
        <Link to="/auth/register?type=business" className="btn-primary text-sm">Create a business account</Link>
        <Link to="/account" className="btn-ghost text-sm">Back to account</Link>
      </div>
    </div>
  )
}

/* ── Listings ─────────────────────────────────────────────────────────────── */
function ListingsPanel() {
  const { user } = useAuth()
  const [rows, setRows] = useState<BusinessListing[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [editing, setEditing] = useState<{ id?: string; draft: ListingDraft; original?: BusinessListing } | null>(null)

  async function load() {
    if (!user) return
    setLoading(true)
    try {
      setRows(await listMyListings(user.id))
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
    if (!editing || !user) return
    const { error } = editing.id
      ? await updateMyListing(editing.id, editing.draft)
      : await createMyListing(user.id, editing.draft)
    if (error) return setError(error)
    setEditing(null)
    void load()
  }

  async function toggleBookings(listing: BusinessListing) {
    const result = await setBookingRequestsEnabled(listing.id, !listing.booking_requests_enabled)
    if (result.error) setError(result.error)
    else void load()
  }

  async function remove(id: string) {
    const { error } = await deleteMyListing(id)
    if (error) setError(error)
    else void load()
  }

  if (loading) return <p className="text-sm text-ink-400">Loading your listings…</p>

  return (
    <div className="space-y-4">
      {error && <Err msg={error} onRetry={load} />}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-ink-500">
          New and edited listings are reviewed by NepalBuddy before they appear publicly.
        </p>
        {!editing && (
          <button
            onClick={() => setEditing({ draft: { ...EMPTY_LISTING } })}
            className="btn-primary inline-flex shrink-0 items-center gap-1.5 text-sm"
          >
            <Plus size={15} /> Add listing
          </button>
        )}
      </div>

      {editing && (
        <ListingForm
          value={editing.draft}
          isNew={!editing.id}
          warnReverify={!!editing.original && editing.original.status === 'verified' && materialChanged(editing.draft, editing.original)}
          onChange={(draft) => setEditing({ ...editing, draft })}
          onSave={save}
          onCancel={() => setEditing(null)}
        />
      )}

      {rows.length === 0 && !editing ? (
        <div className="rounded-xl border border-dashed border-ink-900/15 bg-white p-6 text-center sm:p-10">
          <Store size={26} className="mx-auto text-ink-300" />
          <p className="mt-3 text-sm font-semibold text-ink-700">No listings yet</p>
          <p className="mt-1 text-sm text-ink-500">Add your business name and type to submit your first listing for review.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {rows.map((p) => (
            <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ink-900/10 bg-white p-4">
              <div className="min-w-0 grow basis-60">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="min-w-0 font-semibold text-ink-900">{p.name}</h2>
                  <OwnerStatus status={p.status} />
                </div>
                <p className="mt-1 text-sm text-ink-500">
                  {[p.type, p.phone, p.email, p.license_authority].filter(Boolean).join(' · ')}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {p.status === 'verified' && p.type !== 'transport' && p.booking_requests_enabled !== undefined && (
                  <button type="button" className="btn-outline px-3 text-sm" onClick={() => void toggleBookings(p)}>
                    {p.booking_requests_enabled ? 'Pause new bookings' : 'Accept booking requests'}
                  </button>
                )}
                <button onClick={() => setEditing({ id: p.id, draft: toListingDraft(p), original: p })} aria-label={`Edit ${p.name}`} className="btn-ghost px-3 text-sm">
                  Edit
                </button>
                {p.status !== 'verified' && (
                  <ConfirmAction
                    question={`Permanently delete the listing for “${p.name}”?`}
                    confirmLabel="Delete listing"
                    onConfirm={() => remove(p.id)}
                    aria-label={`Delete ${p.name}`}
                    title="Delete"
                    className="grid h-11 w-11 place-items-center rounded-full text-red-600 hover:bg-red-50"
                  >
                    <Trash2 size={15} />
                  </ConfirmAction>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function materialChanged(d: ListingDraft, p: BusinessListing): boolean {
  return (
    d.name.trim() !== p.name ||
    d.type !== p.type ||
    (d.license_no.trim() || null) !== (p.license_no ?? null) ||
    (d.license_authority.trim() || null) !== (p.license_authority ?? null)
  )
}

function ListingForm({
  value, isNew, warnReverify, onChange, onSave, onCancel,
}: {
  value: ListingDraft
  isNew: boolean
  warnReverify: boolean
  onChange: (d: ListingDraft) => void
  onSave: () => void
  onCancel: () => void
}) {
  const set = (k: keyof ListingDraft, v: string) => onChange({ ...value, [k]: v })
  return (
    <div className="rounded-xl border border-brand-200 bg-brand-50/30 p-4">
      <h2 className="font-semibold text-ink-900">{isNew ? 'New listing' : 'Edit listing'}</h2>
      <p className="mt-1 text-sm text-ink-600">Enter a business name and choose a type. Other fields are optional.</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <L label="Business name">
          <input className={input} required value={value.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. Himalayan Trails Pvt. Ltd." />
        </L>
        <L label="Type">
          <select className={input} value={value.type} onChange={(e) => set('type', e.target.value as ProviderType)}>
            {PROVIDER_TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </L>
        <L label="Website"><input className={input} value={value.website} onChange={(e) => set('website', e.target.value)} placeholder="https://" /></L>
        <L label="Maps URL"><input className={input} value={value.maps_url} onChange={(e) => set('maps_url', e.target.value)} placeholder="https://maps.google.com/…" /></L>
        <L label="Phone"><input className={input} value={value.phone} onChange={(e) => set('phone', e.target.value)} /></L>
        <L label="WhatsApp"><input className={input} value={value.whatsapp} onChange={(e) => set('whatsapp', e.target.value)} /></L>
        <L label="Email"><input className={input} value={value.email} onChange={(e) => set('email', e.target.value)} /></L>
        <L label="Licence no."><input className={input} value={value.license_no} onChange={(e) => set('license_no', e.target.value)} placeholder="e.g. tourism board reg." /></L>
        <L label="Licence authority"><input className={input} value={value.license_authority} onChange={(e) => set('license_authority', e.target.value)} placeholder="e.g. Nepal Tourism Board" /></L>
      </div>
      {warnReverify && (
        <p className="mt-4 flex gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          <Clock size={15} className="mt-0.5 shrink-0" />
          This business is verified. Changing its name, type or licence details sends it back for
          re-verification and hides its live products from the public until an administrator re-approves it.
          Contact details (phone, email, website) can be updated without re-review.
        </p>
      )}
      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <button onClick={onSave} disabled={!value.name.trim()} className="btn-primary text-sm disabled:opacity-50">
          {isNew ? 'Submit for review' : 'Save changes'}
        </button>
        <button onClick={onCancel} className="btn-ghost text-sm">Cancel</button>
      </div>
      <p className="mt-2 text-xs text-ink-500">
        A licence reference helps us verify your business faster. Listings go live once verified.
      </p>
    </div>
  )
}

/* ── Inquiries for my listings ────────────────────────────────────────────── */
function InquiriesPanel() {
  const { user } = useAuth()
  const [rows, setRows] = useState<ListingInquiry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  async function load() {
    if (!user) return
    setLoading(true)
    try {
      const mine = await listMyListings(user.id)
      setRows(await listListingInquiries(mine.map((m) => m.id)))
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

  async function change(id: string, status: string) {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)))
    const { error } = await setListingInquiryStatus(id, status)
    if (error) setError(error)
  }

  if (loading) return <p className="text-sm text-ink-400">Loading inquiries…</p>
  if (error) return <Err msg={error} onRetry={load} />
  if (rows.length === 0)
    return (
      <div className="rounded-xl border border-dashed border-ink-900/15 bg-white p-6 text-center sm:p-10">
        <Inbox size={26} className="mx-auto text-ink-300" />
        <p className="mt-3 text-sm font-semibold text-ink-700">No inquiries yet</p>
        <p className="mt-1 text-sm text-ink-500">Requests to your verified listings will show up here.</p>
      </div>
    )

  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <button onClick={load} className="btn-ghost gap-1.5 px-3 text-sm">
          <RefreshCw size={13} /> Refresh
        </button>
      </div>
      {rows.map((q) => (
        <div key={q.id} className="rounded-xl border border-ink-900/10 bg-white p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-ink-900">{q.subject_label ?? 'Booking request'}</p>
              <p className="mt-1 text-xs text-ink-500">
                <code>{q.reference}</code> · {new Date(q.created_at).toLocaleString()}
              </p>
              <p className="mt-2 text-sm text-ink-700">
                {q.name} · <a className="text-brand-600" href={`mailto:${q.email}`}>{q.email}</a>
                {q.phone ? ` · ${q.phone}` : ''}
              </p>
              <p className="mt-1 text-xs text-ink-500">
                {q.party_size ? `${q.party_size} travellers` : 'party size n/a'}
                {q.travel_date ? ` · ${q.travel_date}` : ''}
              </p>
              {q.message && <p className="mt-2 whitespace-pre-wrap rounded-lg bg-canvas p-3 text-sm text-ink-600">{q.message}</p>}
            </div>
            <select
              value={q.status}
              onChange={(e) => change(q.id, e.target.value)}
              className={`${input} capitalize sm:w-auto`}
              aria-label={`Inquiry status for ${q.reference}`}
            >
              {INQUIRY_STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>
      ))}
    </div>
  )
}

/* ── small shared bits ────────────────────────────────────────────────────── */
function TabBtn({ active, onClick, icon: Icon, label }: { active: boolean; onClick: () => void; icon: typeof Inbox; label: string }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={`-mb-px inline-flex flex-col items-center justify-center gap-1.5 border-b-2 py-2 text-sm font-semibold transition sm:flex-row sm:px-3 ${
        active ? 'border-brand-500 text-brand-700' : 'border-transparent text-ink-500 hover:text-ink-800'
      }`}
    >
      <Icon size={15} /> {label}
    </button>
  )
}

function OwnerStatus({ status }: { status: string }) {
  if (status === 'verified')
    return <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-700"><CheckCircle2 size={13} /> Live</span>
  if (status === 'rejected')
    return <span className="inline-flex items-center gap-1 rounded-full bg-ink-900/5 px-2.5 py-1 text-xs font-semibold text-ink-500"><XCircle size={13} /> Not approved</span>
  return <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2.5 py-1 text-xs font-semibold text-amber-700"><Clock size={13} /> In review</span>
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
      <button onClick={onRetry} className="inline-flex items-center gap-1 font-semibold">
        <RefreshCw size={13} /> Retry
      </button>
    </div>
  )
}
