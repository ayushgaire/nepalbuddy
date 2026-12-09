import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mountain } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import AuthShell from './AuthShell'

export default function LoginPage() {
  const { signIn, enabled } = useAuth()
  const navigate = useNavigate()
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
      else navigate('/')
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
          Auth runs once Supabase is connected (add keys to <code>.env.local</code>). Your shortlist already
          works locally without an account.
        </div>
      )}
      <form onSubmit={submit} className="space-y-3">
        <input type="email" required placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className="nb-auth" aria-label="Email" name="email" autoComplete="email" autoCapitalize="off" spellCheck={false} inputMode="email" />
        <input type="password" required placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} className="nb-auth" aria-label="Password" name="password" autoComplete="current-password" />
        {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
        <button type="submit" disabled={busy || !enabled} className="btn-primary w-full py-3">
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
      <Link to="/auth/forgot" className="mt-3 block text-center text-sm text-ink-500 hover:text-brand-600">
        Forgot your password?
      </Link>
      <p className="mt-5 text-center text-sm text-ink-500">
        New here?{' '}
        <Link to="/auth/register" className="font-semibold text-brand-600 hover:text-brand-700">
          Create an account
        </Link>
      </p>
      <Link to="/" className="mt-3 block text-center text-sm text-ink-400 hover:text-ink-600">
        Continue as guest
      </Link>
      <span className="pointer-events-none absolute left-6 top-6 flex items-center gap-1.5 text-sm font-extrabold">
        <Mountain size={16} className="text-brand-500" /> NepalBuddy
      </span>
    </AuthShell>
  )
}
