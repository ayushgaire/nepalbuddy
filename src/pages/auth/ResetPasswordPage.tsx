import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mountain } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import AuthShell from './AuthShell'
import PasswordField from './PasswordField'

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
    <AuthShell title="Choose a new password" subtitle="Open this page from the reset link in your email.">
      {!enabled && (
        <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
          Password reset is unavailable right now. Please try again later.
        </div>
      )}
      <form onSubmit={submit} className="space-y-3">
        <PasswordField
          label="New password"
          hint="At least 6 characters"
          name="password"
          autoComplete="new-password"
          required
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <PasswordField
          label="Password confirmation"
          name="confirm"
          autoComplete="new-password"
          required
          minLength={6}
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
        />
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        <button type="submit" disabled={busy || !enabled} className="btn-primary w-full py-3">
          {busy ? 'Saving…' : 'Update password'}
        </button>
      </form>
      <Link to="/auth/login" className="mt-4 block py-1 text-center text-sm font-semibold text-brand-600 hover:text-brand-700">
        Back to sign in
      </Link>
      <span className="pointer-events-none absolute left-6 top-6 flex items-center gap-1.5 text-sm font-extrabold">
        <Mountain size={16} className="text-brand-500" /> NepalBuddy
      </span>
    </AuthShell>
  )
}
