import { ArrowUpRight } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import AuthShell from './AuthShell'
import { bookingReturn } from './bookingReturn'
import PasswordField from './PasswordField'

export default function LoginPage() {
  const { signIn, enabled } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const bookingPath = bookingReturn(params)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (busy || !enabled) return

    setBusy(true)
    setError(null)

    try {
      const { error } = await signIn(email.trim(), password)
      if (error) setError(error)
      else navigate(bookingPath || '/', { replace: true })
    } catch {
      setError('Unable to sign in. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell title="Welcome back" subtitle={!bookingPath ? 'Sign in to see your saved places and trips.' : 'Sign in to continue your booking request.'}>
      {!enabled && (
        <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
          Sign-in is unavailable right now. You can still browse and save places on this device.
        </div>
      )}
      {params.get('reset') === '1' && (
        <p role="status" className="mb-4 text-sm font-medium">Password updated. Sign in with your new password.</p>
      )}
      <form onSubmit={submit} className="space-y-4">
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-ink-600">Email</span>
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
        <PasswordField
          label="Password"
          action={<Link to="/auth/forgot" className="py-1 text-sm font-medium text-muted hover:underline">Forgot password?</Link>}
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          name="password"
          autoComplete="current-password"
        />
        {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
        <button type="submit" disabled={busy || !enabled} className="btn-primary w-full py-3">
          {busy ? 'Signing in…' : <>Sign in <ArrowUpRight size={18} aria-hidden /></>}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">
        New here?{' '}
        <Link to={!bookingPath ? '/auth/register' : `/auth/register?next=${encodeURIComponent(bookingPath)}`} className="font-semibold text-brand-600 hover:text-brand-700">
          Create an account
        </Link>
      </p>
      <Link to="/" className="mt-4 block border-t border-ink-900/10 pt-4 text-center text-sm text-muted hover:text-ink-700">
        Continue as guest
      </Link>
    </AuthShell>
  )
}
