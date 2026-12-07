import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mountain } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import AuthShell from './AuthShell'

export default function ResetPasswordPage() {
  const { updatePassword, enabled } = useAuth()
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (password !== confirm) {
      setError('Passwords do not match.')
      return
    }
    setBusy(true)
    setError(null)
    const { error } = await updatePassword(password)
    setBusy(false)
    if (error) setError(error)
    else navigate('/auth/login?reset=1')
  }

  return (
    <AuthShell title="Choose a new password" subtitle="Enter a new password for your account.">
      {!enabled && (
        <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
          Password reset runs once Supabase is connected.
        </div>
      )}
      <form onSubmit={submit} className="space-y-3">
        <input
          type="password"
          required
          minLength={6}
          placeholder="New password (min 6 chars)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="nb-auth"
        />
        <input
          type="password"
          required
          minLength={6}
          placeholder="Confirm new password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          className="nb-auth"
        />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button type="submit" disabled={busy} className="btn-primary w-full py-3">
          {busy ? 'Saving…' : 'Update password'}
        </button>
      </form>
      <p className="mt-4 text-center text-xs text-ink-400">
        Open this page from the reset link in your email so your account is recognised.
      </p>
      <Link to="/auth/login" className="mt-3 block text-center text-sm text-ink-400 hover:text-ink-600">
        Back to sign in
      </Link>
      <span className="pointer-events-none absolute left-6 top-6 flex items-center gap-1.5 text-sm font-extrabold">
        <Mountain size={16} className="text-brand-500" /> NepalBuddy
      </span>
    </AuthShell>
  )
}
