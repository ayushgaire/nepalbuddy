import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Mountain } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import AuthShell from './AuthShell'
import PasswordField from './PasswordField'

export default function LoginPage() {
  const { signIn, enabled } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const returnPath = params.get('next') ?? ''
  const bookingPath = /^\/book\/(hotel|activity|agency|event)\/[a-z0-9-]{1,100}$/.test(returnPath) ? returnPath : '/'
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
      else navigate(bookingPath, { replace: true })
    } catch {
      setError('Unable to sign in. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell title="Welcome back" subtitle="Sign in to sync your saved trips and plans.">
      {!enabled && (
        <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
          Sign-in is unavailable right now. You can still browse and save places on this device.
        </div>
      )}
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
        <PasswordField
          label="Password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          name="password"
          autoComplete="current-password"
        />
        {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
        <button type="submit" disabled={busy || !enabled} className="btn-primary w-full py-3">
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
      <Link to="/auth/forgot" className="mt-3 block py-1 text-center text-sm font-semibold text-brand-600 hover:text-brand-700">
        Forgot your password?
      </Link>
      <p className="mt-5 text-center text-sm text-ink-500">
        New here?{' '}
        <Link to="/auth/register" className="font-semibold text-brand-600 hover:text-brand-700">
          Create an account
        </Link>
      </p>
      <Link to="/" className="mt-3 block py-1 text-center text-sm text-ink-500 hover:text-ink-700">
        Continue as guest
      </Link>
      <span className="pointer-events-none absolute left-6 top-6 flex items-center gap-1.5 text-sm font-extrabold">
        <Mountain size={16} className="text-brand-500" /> NepalBuddy
      </span>
    </AuthShell>
  )
}
