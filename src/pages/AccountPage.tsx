import BookingRequests from '@/components/listings/BookingRequests'
import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Shield, LogOut, Trash2, Check, Map, ChevronRight, Building2 } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { supabase } from '@/lib/supabase'

interface Inquiry {
  id: string
  reference: string
  subject_label: string | null
  status: string
  created_at: string
}

const STATUS_LABEL: Record<string, string> = {
  new: 'Received',
  acknowledged: 'Acknowledged',
  sent: 'Sent to operator',
  responded: 'Operator responded',
  closed: 'Closed',
}

export default function AccountPage() {
  const { user, profile, loading, isAdmin, isBusiness, updateProfile, updatePassword, deleteAccount, signOut } = useAuth()
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [nameMsg, setNameMsg] = useState<string | null>(null)
  const [pw, setPw] = useState('')
  const [pwMsg, setPwMsg] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [inquiries, setInquiries] = useState<Inquiry[]>([])

  useEffect(() => {
    if (profile?.full_name) setName(profile.full_name)
  }, [profile?.full_name])

  useEffect(() => {
    if (!supabase || !user) return
    let cancelled = false
    supabase
      .from('inquiries')
      .select('id, reference, subject_label, status, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        if (!cancelled && data) setInquiries(data as Inquiry[])
      })
    return () => {
      cancelled = true
    }
  }, [user])

  if (loading) return <div className="container-px py-24 text-center text-ink-400">Loading…</div>
  if (!user) return <Navigate to="/auth/login" replace />

  async function saveName(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setNameMsg(null)
    const { error } = await updateProfile({ full_name: name.trim() })
    setBusy(false)
    setNameMsg(error ?? 'Saved')
  }

  async function changePw(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setPwMsg(null)
    const { error } = await updatePassword(pw)
    setBusy(false)
    if (error) setPwMsg(error)
    else {
      setPw('')
      setPwMsg('Password updated')
    }
  }

  async function doDelete() {
    setBusy(true)
    setError(null)
    const { error } = await deleteAccount()
    setBusy(false)
    if (error) setError(error)
    else navigate('/')
  }

  return (
    <div className="container-px mx-auto max-w-2xl py-12 sm:py-16">
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-bold text-ink-900">Your account</h1>
        {isAdmin && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-500/10 px-3 py-1 text-xs font-bold text-brand-700">
            <Shield size={13} /> Admin
          </span>
        )}
      </div>
      <p className="mt-1 text-sm text-ink-500">Signed in as {user.email}</p>

      {/* Your trips */}
      <Link
        to="/trips"
        className="mt-8 flex items-center gap-3 rounded-2xl border border-ink-900/10 bg-white p-5 transition hover:border-brand-300 hover:shadow-card"
      >
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-500/10 text-brand-600">
          <Map size={18} />
        </span>
        <span className="flex-1">
          <span className="block font-semibold text-ink-900">Your trips</span>
          <span className="block text-sm text-ink-500">Build day-by-day itineraries, budgets and share links.</span>
        </span>
        <ChevronRight size={18} className="text-ink-400" />
      </Link>

      {/* Business dashboard — only for business accounts */}
      {isBusiness && (
        <Link
          to="/business"
          className="mt-4 flex items-center gap-3 rounded-2xl border border-ink-900/10 bg-white p-5 transition hover:border-brand-300 hover:shadow-card"
        >
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-500/10 text-brand-600">
            <Building2 size={18} />
          </span>
          <span className="flex-1">
            <span className="block font-semibold text-ink-900">Business dashboard</span>
            <span className="block text-sm text-ink-500">Manage your listings and the booking requests travellers send you.</span>
          </span>
          <ChevronRight size={18} className="text-ink-400" />
        </Link>
      )}

      {/* Profile */}
      <section className="mt-5 rounded-2xl border border-ink-900/10 bg-white p-6">
        <h2 className="text-sm font-bold uppercase tracking-wide text-ink-500">Profile</h2>
        <form onSubmit={saveName} className="mt-4 space-y-3">
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-ink-600">Full name</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="w-full rounded-xl border border-ink-900/12 bg-[#faf8f5] px-3.5 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15"
            />
          </label>
          <div className="flex items-center gap-3">
            <button type="submit" disabled={busy} className="btn-primary text-sm">
              Save
            </button>
            {nameMsg && (
              <span className="inline-flex items-center gap-1 text-sm text-emerald-600">
                <Check size={15} /> {nameMsg}
              </span>
            )}
          </div>
        </form>
      </section>

      {/* Password */}
      <section className="mt-5 rounded-2xl border border-ink-900/10 bg-white p-6">
        <h2 className="text-sm font-bold uppercase tracking-wide text-ink-500">Password</h2>
        <form onSubmit={changePw} className="mt-4 space-y-3">
          <input
            type="password"
            minLength={6}
            required
            value={pw}
            onChange={(e) => setPw(e.target.value)}
            placeholder="New password (min 6 chars)"
            className="w-full rounded-xl border border-ink-900/12 bg-[#faf8f5] px-3.5 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15"
          />
          <div className="flex items-center gap-3">
            <button type="submit" disabled={busy} className="btn-outline text-sm">
              Update password
            </button>
            {pwMsg && <span className="text-sm text-ink-500">{pwMsg}</span>}
          </div>
        </form>
      </section>

      <div className="mt-5">
        <BookingRequests key={user.id} userId={user.id} />
      </div>

      {/* Trip enquiries */}
      <section className="mt-5 rounded-2xl border border-ink-900/10 bg-white p-6">
        <h2 className="text-sm font-bold uppercase tracking-wide text-ink-500">Your trip enquiries</h2>
        {inquiries.length === 0 ? (
          <p className="mt-3 text-sm text-ink-400">
            No requests yet. Send one from any destination or your trip plan.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-ink-900/5">
            {inquiries.map((q) => (
              <li key={q.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink-800">
                    {q.subject_label ?? 'Trip enquiry'}
                  </p>
                  <p className="text-xs text-ink-400">
                    <code>{q.reference}</code> · {new Date(q.created_at).toLocaleDateString()}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-ink-900/5 px-2.5 py-1 text-xs font-semibold text-ink-600">
                  {STATUS_LABEL[q.status] ?? q.status}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Danger zone */}
      <section className="mt-5 rounded-2xl border border-red-200 bg-red-50/40 p-6">
        <h2 className="text-sm font-bold uppercase tracking-wide text-red-700">Account</h2>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button onClick={() => signOut()} className="btn-ghost inline-flex items-center gap-1.5 text-sm">
            <LogOut size={15} /> Sign out
          </button>
          {!confirmingDelete ? (
            <button
              onClick={() => setConfirmingDelete(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-red-300 px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-100"
            >
              <Trash2 size={15} /> Delete account
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-sm text-red-700">This permanently deletes your account and data.</span>
              <button onClick={doDelete} disabled={busy} className="rounded-full bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700">
                {busy ? 'Deleting…' : 'Confirm delete'}
              </button>
              <button onClick={() => setConfirmingDelete(false)} className="btn-ghost text-sm">
                Cancel
              </button>
            </div>
          )}
        </div>
        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
      </section>
    </div>
  )
}
