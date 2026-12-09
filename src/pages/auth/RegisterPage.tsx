
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Mountain } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import AuthShell from './AuthShell'

export default function RegisterPage() {
  const { signUp, enabled } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)
  const [busy, setBusy] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (busy || !enabled) return

    setError(null)

    if (!name.trim()) {
      setError('Please enter your full name.')
      return
    }

    setBusy(true)

    try {
      const { error } = await signUp(name.trim(), email.trim(), password)
      if (error) setError(error)
      else setDone(true)
    } catch {
      setError('Unable to create your account. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell title="Create your account" subtitle="Save trips, build plans and request bookings.">
      {!enabled && (
        <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
          Sign-up runs once Supabase is connected (add keys to <code>.env.local</code>). You can use the whole
          site as a guest meanwhile.
        </div>
      )}
      {done ? (
        <div className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700">
          Check your inbox to confirm your email, then sign in.
          <Link to="/auth/login" className="mt-3 block font-semibold underline">
            Go to sign in
          </Link>
        </div>
      ) : (
        <>
          <form onSubmit={submit} className="space-y-3">
            <input
              required
              placeholder="Full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="nb-auth"
              aria-label="Full name"
              name="name"
              autoComplete="name"
            />
            <input
              type="email"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="nb-auth"
              aria-label="Email"
              name="email"
              autoComplete="email"
              autoCapitalize="off"
              spellCheck={false}
              inputMode="email"
            />
            <input
              type="password"
              required
              minLength={6}
              placeholder="At least 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="nb-auth"
              aria-label="Password"
              name="password"
              autoComplete="new-password"
            />
            {error && (
              <p className="text-sm text-red-600" role="alert">
                {error}
              </p>
            )}
            <button type="submit" disabled={busy || !enabled} className="btn-primary w-full py-3">
              {busy ? 'Creating…' : 'Get started'}
            </button>
          </form>
          <p className="mt-5 text-center text-sm text-ink-500">
            Already have an account?{' '}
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
