import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Mountain } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import AuthShell from './AuthShell'

export default function ForgotPasswordPage() {
  const { resetPassword, enabled } = useAuth()
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)
  const [busy, setBusy] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    const { error } = await resetPassword(email)
    setBusy(false)
    if (error) setError(error)
    else setDone(true)
  }

  return (
    <AuthShell title="Reset your password" subtitle="We'll email you a secure link to set a new one.">
      {!enabled && (
        <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
          Password reset is unavailable right now. Please try again later.
        </div>
      )}
      {done ? (
        <div role="status" className="break-words rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700">
          If an account exists for <strong>{email}</strong>, a reset link is on its way. Open it on this device
          to choose a new password.
          <Link to="/auth/login" className="mt-3 block font-semibold underline">
            Back to sign in
          </Link>
        </div>
      ) : (
        <>
          <form onSubmit={submit} className="space-y-3">
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-ink-600">Email</span>
              <input
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="nb-auth"
                name="email"
                autoComplete="email"
                autoCapitalize="off"
                spellCheck={false}
                inputMode="email"
              />
            </label>
            {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
            <button type="submit" disabled={busy || !enabled} className="btn-primary w-full py-3">
              {busy ? 'Sending…' : 'Send reset link'}
            </button>
          </form>
          <p className="mt-5 text-center text-sm text-ink-500">
            Remembered it?{' '}
            <Link to="/auth/login" className="font-semibold text-brand-600 hover:text-brand-700">
              Sign in
            </Link>
          </p>
        </>
      )}
      <span className="pointer-events-none absolute left-6 top-6 flex items-center gap-1.5 text-sm font-extrabold">
        <Mountain size={16} className="text-brand-500" /> NepalBuddy
      </span>
    </AuthShell>
  )
}
