import { useEffect, useMemo, useState } from 'react'
import { RefreshCw, Check, MessageSquare, X, Archive, AlertCircle, Eye, EyeOff, Clock } from 'lucide-react'
import {
  listListingsForModeration,
  moderateListing,
  type AdminListing,
  type ListingModerationStatus,
  type ModerationDecision,
} from '@/lib/admin'

const input =
  'w-full rounded-lg border border-ink-900/12 bg-white px-3 py-2 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15'

type Filter = 'review' | 'published' | 'all'

export default function ListingModerationPanel() {
  const [rows, setRows] = useState<AdminListing[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filter, setFilter] = useState<Filter>('review')

  async function load() {
    setLoading(true)
    try {
      setRows(await listListingsForModeration())
      setError(null)
    } catch (e) {
      setError(String((e as Error).message ?? e))
    }
    setLoading(false)
  }
  useEffect(() => {
    void load()
  }, [])

  async function decide(id: string, status: ModerationDecision, note?: string) {
    const { error } = await moderateListing(id, status, note)
    if (error) setError(error)
    else void load()
  }

  const reviewCount = useMemo(() => rows.filter((r) => r.status === 'submitted').length, [rows])
  const shown = useMemo(() => {
    if (filter === 'review') return rows.filter((r) => r.status === 'submitted' || r.status === 'changes_requested')
    if (filter === 'published') return rows.filter((r) => r.status === 'published')
    return rows
  }, [rows, filter])

  if (loading) return <p className="text-sm text-ink-400">Loading listings…</p>

  return (
    <div className="space-y-4">
      {error && <Err msg={error} onRetry={load} />}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          <FilterBtn active={filter === 'review'} onClick={() => setFilter('review')} label={`Needs review${reviewCount ? ` (${reviewCount})` : ''}`} />
          <FilterBtn active={filter === 'published'} onClick={() => setFilter('published')} label="Published" />
          <FilterBtn active={filter === 'all'} onClick={() => setFilter('all')} label="All" />
        </div>
        <button onClick={load} className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-500 hover:text-ink-800">
          <RefreshCw size={13} /> Refresh
        </button>
      </div>

      <p className="text-sm text-ink-500">
        Review submitted products before they go public. An approved product shows publicly only once its
        business is also <span className="font-semibold text-emerald-600">verified</span>.
      </p>

      {shown.length === 0 ? (
        <p className="text-sm text-ink-400">Nothing here right now.</p>
      ) : (
        <div className="space-y-2">
          {shown.map((l) => (
            <ModerationRow key={l.id} listing={l} onDecide={decide} />
          ))}
        </div>
      )}
    </div>
  )
}

function ModerationRow({
  listing,
  onDecide,
}: {
  listing: AdminListing
  onDecide: (id: string, status: ModerationDecision, note?: string) => void
}) {
  const [mode, setMode] = useState<null | 'changes_requested' | 'rejected'>(null)
  const [note, setNote] = useState('')
  const providerVerified = listing.provider?.status === 'verified'
  const price = (listing.base_price_cents / 100).toFixed(2)

  function submitNote() {
    if (!mode || !note.trim()) return
    onDecide(listing.id, mode, note.trim())
    setMode(null)
    setNote('')
  }

  return (
    <div className="rounded-xl border border-ink-900/10 bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 grow basis-60">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="min-w-0 font-semibold text-ink-900">{listing.title}</h3>
            <ModStatusBadge status={listing.status} providerVerified={providerVerified} />
          </div>
          <p className="mt-1 text-sm text-ink-500">
            {listing.type} · {listing.provider?.name ?? 'unknown business'}
            {listing.provider ? ` (${listing.provider.status})` : ''} · {listing.currency} {price} {listing.pricing_unit.replace('_', ' ')}
            {listing.location ? ` · ${listing.location}` : ''}
          </p>
          {listing.summary && <p className="mt-1 line-clamp-2 text-sm text-ink-600">{listing.summary}</p>}
          {listing.moderation?.review_note && (
            <p className="mt-2 rounded-lg bg-canvas p-2 text-xs text-ink-600">
              <span className="font-semibold">Last note:</span> {listing.moderation.review_note}
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {listing.status !== 'published' && (
            <button onClick={() => onDecide(listing.id, 'published')} className="btn-primary inline-flex items-center gap-1.5 px-3 text-sm">
              <Check size={14} /> Approve
            </button>
          )}
          <button onClick={() => setMode(mode === 'changes_requested' ? null : 'changes_requested')} className="btn-outline inline-flex items-center gap-1.5 px-3 text-sm">
            <MessageSquare size={14} /> Request changes
          </button>
          {listing.status !== 'rejected' && listing.status !== 'published' && (
            <button onClick={() => setMode(mode === 'rejected' ? null : 'rejected')} className="btn-ghost inline-flex items-center gap-1.5 px-3 text-sm text-red-600 hover:bg-red-50">
              <X size={14} /> Reject
            </button>
          )}
          {listing.status === 'published' && (
            <button onClick={() => onDecide(listing.id, 'archived')} className="btn-ghost inline-flex items-center gap-1.5 px-3 text-sm">
              <Archive size={14} /> Unpublish
            </button>
          )}
        </div>
      </div>

      {mode && (
        <div className="mt-3 rounded-lg border border-ink-900/10 bg-canvas p-3">
          <label className="mb-1 block text-xs font-semibold text-ink-600">
            {mode === 'rejected' ? 'Reason for rejection (sent to the operator)' : 'What needs to change (sent to the operator)'}
          </label>
          <textarea
            className={`${input} resize-y`}
            rows={2}
            maxLength={2000}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={mode === 'rejected' ? 'e.g. This duplicates an existing listing.' : 'e.g. Add a real cover photo and a clearer itinerary.'}
          />
          <div className="mt-2 flex gap-2">
            <button onClick={submitNote} disabled={!note.trim()} className="btn-primary text-sm disabled:opacity-50">
              {mode === 'rejected' ? 'Reject with reason' : 'Send back for changes'}
            </button>
            <button onClick={() => { setMode(null); setNote('') }} className="btn-ghost text-sm">Cancel</button>
          </div>
        </div>
      )}
    </div>
  )
}

function ModStatusBadge({ status, providerVerified }: { status: ListingModerationStatus; providerVerified: boolean }) {
  const map: Record<ListingModerationStatus, { tone: string; icon: React.ReactNode; label: string }> = {
    draft: { tone: 'bg-ink-900/5 text-ink-500', icon: <EyeOff size={13} />, label: 'Draft' },
    submitted: { tone: 'bg-flagblue/10 text-flagblue', icon: <Clock size={13} />, label: 'In review' },
    changes_requested: { tone: 'bg-amber-500/10 text-amber-700', icon: <AlertCircle size={13} />, label: 'Changes requested' },
    published: providerVerified
      ? { tone: 'bg-emerald-500/10 text-emerald-700', icon: <Eye size={13} />, label: 'Live' }
      : { tone: 'bg-ink-900/5 text-ink-500', icon: <EyeOff size={13} />, label: 'Published · business unverified' },
    rejected: { tone: 'bg-red-500/10 text-red-700', icon: <AlertCircle size={13} />, label: 'Rejected' },
    archived: { tone: 'bg-ink-900/5 text-ink-500', icon: <Archive size={13} />, label: 'Archived' },
  }
  const s = map[status]
  return <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${s.tone}`}>{s.icon} {s.label}</span>
}

function FilterBtn({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full px-3 py-1 text-xs font-semibold transition ${active ? 'bg-brand-500 text-white' : 'bg-ink-900/5 text-ink-600 hover:bg-ink-900/10'}`}
    >
      {label}
    </button>
  )
}

function Err({ msg, onRetry }: { msg: string; onRetry: () => void }) {
  return (
    <div role="alert" className="flex items-center justify-between rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
      <span>{msg}</span>
      <button onClick={onRetry} className="inline-flex items-center gap-1 font-semibold">
        <RefreshCw size={13} /> Retry
      </button>
    </div>
  )
}
