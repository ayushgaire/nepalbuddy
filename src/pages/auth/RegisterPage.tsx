import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Mountain, Compass, Building2, Eye, EyeOff, Check } from 'lucide-react'
import { useAuth, type AccountType } from '@/context/AuthContext'
import AuthShell from './AuthShell'

const ACCOUNT_TYPES: {
  value: AccountType
  label: string
  blurb: string
  icon: typeof Compass
}[] = [
  { value: 'traveler', label: 'Traveller', blurb: 'Plan trips, save places, request bookings.', icon: Compass },
  { value: 'business', label: 'Business', blurb: 'Agency or stay — list and reach travellers.', icon: Building2 },
]

export default function RegisterPage() {
  const { signUp, enabled } = useAuth()
  const [accountType, setAccountType] = useState<AccountType>('traveler')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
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
    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    setBusy(true)
    try {
      const { error } = await signUp(name.trim(), email.trim(), password, accountType)
      if (error) setError(error)
      else setDone(true)
    } catch {
      setError('Unable to create your account. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  const nameLabel = accountType === 'business' ? 'Business or contact name' : 'Full name'

  return (
    <AuthShell
      title="Create your account"
      subtitle="Save trips and plans as a traveller, or list your agency or stay as a business."
    >
      {!enabled && (
        <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
          Sign-up runs once Supabase is connected (add keys to <code>.env.local</code>). You can use the whole
          site as a guest meanwhile.
        </div>
      )}

      {done ? (
        <div className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700">
          <p className="flex items-center gap-2 font-semibold">
            <Check size={16} /> Account created
          </p>
          <p className="mt-1">
            Check your inbox to confirm your email, then sign in
            {accountType === 'business' ? ' to set up your business listing.' : '.'}
          </p>
          <Link to="/auth/login" className="mt-3 block font-semibold underline">
            Go to sign in
          </Link>
        </div>
      ) : (
        <>
          {/* Account type — the first choice, because it shapes the rest of the flow */}
          <div role="radiogroup" aria-label="Account type" className="mb-4 grid grid-cols-2 gap-2.5">
            {ACCOUNT_TYPES.map(({ value, label, blurb, icon: Icon }) => {
              const active = accountType === value
              return (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setAccountType(value)}
                  className={
                    'rounded-xl border p-3 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40 ' +
                    (active
                      ? 'border-brand-500 bg-brand-50 ring-1 ring-brand-500'
                      : 'border-ink-200 bg-white hover:border-ink-300')
                  }
                >
                  <Icon size={18} className={active ? 'text-brand-600' : 'text-ink-400'} />
                  <span className="mt-1.5 block text-sm font-semibold text-ink-900">{label}</span>
                  <span className="mt-0.5 block text-[11.5px] leading-snug text-ink-500">{blurb}</span>
                </button>
              )
            })}
          </div>

          <form onSubmit={submit} className="space-y-3">
            <input
              required
              placeholder={nameLabel}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="nb-auth"
              aria-label={nameLabel}
              name="name"
              autoComplete={accountType === 'business' ? 'organization' : 'name'}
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
            <div className="relative">
              <input
                type={showPw ? 'text' : 'password'}
                required
                minLength={6}
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="nb-auth pr-11"
                aria-label="Password"
                name="password"
                autoComplete="new-password"
              />
              <button
                type="button"
                onClick={() => setShowPw((s) => !s)}
                aria-label={showPw ? 'Hide password' : 'Show password'}
                aria-pressed={showPw}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 grid h-7 w-7 place-items-center rounded-md text-ink-400 hover:text-ink-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40"
              >
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {error && (
              <p className="text-sm text-red-600" role="alert">
                {error}
              </p>
            )}
            <button type="submit" disabled={busy || !enabled} className="btn-primary w-full py-3">
              {busy ? 'Creating…' : accountType === 'business' ? 'Create business account' : 'Get started'}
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
