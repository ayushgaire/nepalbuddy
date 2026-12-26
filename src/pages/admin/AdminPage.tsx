import BookingListingsPanel from './BookingListingsPanel'
import ListingModerationPanel from './ListingModerationPanel'
import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { Inbox, Store, ShieldCheck, Plus, Trash2, Check, X, RefreshCw, ClipboardCheck } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import {
  listInquiries,
  setInquiryStatus,
  listProviders,
  saveProvider,
  setProviderStatus,
  deleteProvider,
  INQUIRY_STATUSES,
  PROVIDER_TYPES,
  type AdminInquiry,
  type InquiryStatus,
  type Provider,
  type ProviderDraft,
  type ProviderType,
} from '@/lib/admin'

const input =
  'w-full rounded-lg border border-ink-900/12 bg-white px-3 py-2 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15'

export default function AdminPage() {
  const { user, loading, isAdmin } = useAuth()
  const [tab, setTab] = useState<'inquiries' | 'providers' | 'listings' | 'bookings'>('inquiries')

  if (loading) return <div className="container-px py-24 text-center text-ink-400">Loading…</div>
  if (!user) return <Navigate to="/auth/login" replace />
  if (!isAdmin)
    return (
      <div className="container-px py-24 text-center">
        <h1 className="font-display text-2xl font-bold text-ink-900">Admin only</h1>
        <p className="mt-2 text-ink-500">This area is restricted to NepalBuddy administrators.</p>
      </div>
    )

  return (
    <div className="container-px mx-auto max-w-5xl pb-16 pt-24">
      <div className="flex items-center gap-2">
        <ShieldCheck size={22} className="text-brand-600" />
        <h1 className="font-display text-2xl font-bold text-ink-900">Admin</h1>
      </div>
      <div className="mt-6 flex flex-wrap gap-2 border-b border-ink-900/10">
        <TabBtn active={tab === 'inquiries'} onClick={() => setTab('inquiries')} icon={Inbox} label="Inquiries" />
        <TabBtn active={tab === 'providers'} onClick={() => setTab('providers')} icon={Store} label="Providers" />
        <TabBtn active={tab === 'listings'} onClick={() => setTab('listings')} icon={ClipboardCheck} label="Listings" />
        <TabBtn active={tab === 'bookings'} onClick={() => setTab('bookings')} icon={Check} label="Booking listings" />
      </div>
      <div className="mt-6">
        {tab === 'inquiries' ? (
          <InquiriesPanel />
        ) : tab === 'providers' ? (
          <ProvidersPanel />
        ) : tab === 'listings' ? (
          <ListingModerationPanel />
        ) : (
          <BookingListingsPanel />
        )}
      </div>
    </div>
  )
}

function TabBtn({
  active,
  onClick,
  icon: Icon,
  label,
}: {
  active: boolean
  onClick: () => void
  icon: typeof Inbox
  label: string
}) {
  return (
    <button
      onClick={onClick}
      className={`-mb-px inline-flex items-center gap-1.5 border-b-2 px-3 py-2 text-sm font-semibold transition ${
        active ? 'border-brand-500 text-brand-700' : 'border-transparent text-ink-500 hover:text-ink-800'
      }`}
    >
      <Icon size={15} /> {label}
    </button>
  )
}

/* ── Inquiries ────────────────────────────────────────────────────────────── */
function InquiriesPanel() {
  const [rows, setRows] = useState<AdminInquiry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  async function load() {
    setLoading(true)
    try {
      setRows(await listInquiries())
      setError(null)
    } catch (e) {
      setError(String((e as Error).message ?? e))
    }
    setLoading(false)
  }
  useEffect(() => {
    void load()
  }, [])

  async function change(id: string, status: InquiryStatus) {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)))
    const { error } = await setInquiryStatus(id, status)
    if (error) setError(error)
  }

  if (loading) return <p className="text-sm text-ink-400">Loading inquiries…</p>
  if (error) return <Err msg={error} onRetry={load} />
  if (rows.length === 0) return <p className="text-sm text-ink-400">No inquiries yet.</p>

  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <RefreshBtn onClick={load} />
      </div>
      {rows.map((q) => (
        <div key={q.id} className="rounded-xl border border-ink-900/10 bg-white p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="font-semibold text-ink-900">{q.subject_label ?? 'Trip enquiry'}</p>
              <p className="text-xs text-ink-400">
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
              {q.message && <p className="mt-2 rounded-lg bg-canvas p-2 text-sm text-ink-600">{q.message}</p>}
            </div>
            <select
              value={q.status}
              onChange={(e) => change(q.id, e.target.value as InquiryStatus)}
              className={`${input} w-auto`}
            >
              {INQUIRY_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>
      ))}
    </div>
  )
}

/* ── Providers ────────────────────────────────────────────────────────────── */
const EMPTY_DRAFT: ProviderDraft = {
  name: '',
  type: 'agency',
  website: '',
  phone: '',
  email: '',
  whatsapp: '',
  maps_url: '',
  license_no: '',
  license_authority: '',
  source_url: '',
  status: 'pending',
  notes: '',
}

function ProvidersPanel() {
  const { user } = useAuth()
  const [rows, setRows] = useState<Provider[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [editing, setEditing] = useState<{ id?: string; draft: ProviderDraft } | null>(null)

  async function load() {
    setLoading(true)
    try {
      setRows(await listProviders())
      setError(null)
    } catch (e) {
      setError(String((e as Error).message ?? e))
    }
    setLoading(false)
  }
  useEffect(() => {
    void load()
  }, [])

  async function save() {
    if (!editing) return
    const { error } = await saveProvider(editing.draft, editing.id)
    if (error) return setError(error)
    setEditing(null)
    void load()
  }

  async function verify(id: string, status: 'verified' | 'rejected') {
    if (!user) return
    const { error } = await setProviderStatus(id, status, user.id)
    if (error) setError(error)
    else void load()
  }

  async function remove(id: string) {
    const { error } = await deleteProvider(id)
    if (error) setError(error)
    else void load()
  }

  if (loading) return <p className="text-sm text-ink-400">Loading providers…</p>

  return (
    <div className="space-y-4">
      {error && <Err msg={error} onRetry={load} />}
      <div className="flex items-center justify-between">
        <p className="text-sm text-ink-500">
          Add operators only with a genuine source. Nothing shows publicly until marked{' '}
          <span className="font-semibold text-emerald-600">verified</span>.
        </p>
        <button
          onClick={() => setEditing({ draft: { ...EMPTY_DRAFT } })}
          className="btn-primary inline-flex items-center gap-1.5 text-sm"
        >
          <Plus size={15} /> Add provider
        </button>
      </div>

      {editing && (
        <ProviderForm
          value={editing.draft}
          onChange={(draft) => setEditing({ ...editing, draft })}
          onSave={save}
          onCancel={() => setEditing(null)}
        />
      )}

      {rows.length === 0 ? (
        <p className="text-sm text-ink-400">No providers yet.</p>
      ) : (
        <div className="space-y-2">
          {rows.map((p) => (
            <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ink-900/10 bg-white p-4">
              <div className="min-w-0">
                <p className="font-semibold text-ink-900">
                  {p.name} <span className="text-xs font-normal text-ink-400">· {p.type}</span>
                </p>
                <p className="text-xs text-ink-500">
                  {[p.phone, p.email, p.license_authority].filter(Boolean).join(' · ') || 'no contact yet'}
                </p>
                {p.source_url && (
                  <a href={p.source_url} target="_blank" rel="noreferrer" className="text-xs text-brand-600 underline">
                    source
                  </a>
                )}
              </div>
              <div className="flex items-center gap-2">
                <StatusPill status={p.status} />
                <button onClick={() => verify(p.id, 'verified')} title="Verify" className="grid h-8 w-8 place-items-center rounded-full text-emerald-600 hover:bg-emerald-50">
                  <Check size={16} />
                </button>
                <button onClick={() => verify(p.id, 'rejected')} title="Reject" className="grid h-8 w-8 place-items-center rounded-full text-ink-400 hover:bg-ink-900/5">
                  <X size={16} />
                </button>
                <button onClick={() => setEditing({ id: p.id, draft: toDraft(p) })} className="btn-ghost text-xs">
                  Edit
                </button>
                <button onClick={() => remove(p.id)} title="Delete" className="grid h-8 w-8 place-items-center rounded-full text-red-500 hover:bg-red-50">
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function toDraft(p: Provider): ProviderDraft {
  const { id: _id, verified_at: _v, ...rest } = p
  void _id
  void _v
  return rest
}

function ProviderForm({
  value,
  onChange,
  onSave,
  onCancel,
}: {
  value: ProviderDraft
  onChange: (d: ProviderDraft) => void
  onSave: () => void
  onCancel: () => void
}) {
  const set = (k: keyof ProviderDraft, v: string) => onChange({ ...value, [k]: v })
  return (
    <div className="rounded-xl border border-brand-200 bg-brand-50/30 p-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <L label="Name">
          <input className={input} value={value.name} onChange={(e) => set('name', e.target.value)} />
        </L>
        <L label="Type">
          <select className={input} value={value.type} onChange={(e) => set('type', e.target.value as ProviderType)}>
            {PROVIDER_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </L>
        <L label="Website"><input className={input} value={value.website ?? ''} onChange={(e) => set('website', e.target.value)} /></L>
        <L label="Maps URL"><input className={input} value={value.maps_url ?? ''} onChange={(e) => set('maps_url', e.target.value)} /></L>
        <L label="Phone"><input className={input} value={value.phone ?? ''} onChange={(e) => set('phone', e.target.value)} /></L>
        <L label="WhatsApp"><input className={input} value={value.whatsapp ?? ''} onChange={(e) => set('whatsapp', e.target.value)} /></L>
        <L label="Email"><input className={input} value={value.email ?? ''} onChange={(e) => set('email', e.target.value)} /></L>
        <L label="License no."><input className={input} value={value.license_no ?? ''} onChange={(e) => set('license_no', e.target.value)} /></L>
        <L label="License authority"><input className={input} value={value.license_authority ?? ''} onChange={(e) => set('license_authority', e.target.value)} /></L>
        <L label="Source URL (where verified)"><input className={input} value={value.source_url ?? ''} onChange={(e) => set('source_url', e.target.value)} /></L>
      </div>
      <L label="Notes">
        <textarea className={`${input} resize-none`} rows={2} value={value.notes ?? ''} onChange={(e) => set('notes', e.target.value)} />
      </L>
      <div className="mt-3 flex gap-2">
        <button onClick={onSave} disabled={!value.name.trim()} className="btn-primary text-sm disabled:opacity-50">
          Save
        </button>
        <button onClick={onCancel} className="btn-ghost text-sm">
          Cancel
        </button>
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

function StatusPill({ status }: { status: string }) {
  const tone =
    status === 'verified'
      ? 'bg-emerald-500/10 text-emerald-700'
      : status === 'rejected'
        ? 'bg-ink-900/5 text-ink-500'
        : 'bg-amber-500/10 text-amber-700'
  return <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${tone}`}>{status}</span>
}

function Err({ msg, onRetry }: { msg: string; onRetry: () => void }) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
      <span>{msg}</span>
      <button onClick={onRetry} className="inline-flex items-center gap-1 font-semibold">
        <RefreshCw size={13} /> Retry
      </button>
    </div>
  )
}

function RefreshBtn({ onClick }: { onClick: () => void }) {
  return (
    <button onClick={onClick} className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-500 hover:text-ink-800">
      <RefreshCw size={13} /> Refresh
    </button>
  )
}
