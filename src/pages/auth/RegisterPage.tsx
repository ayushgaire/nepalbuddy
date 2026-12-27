import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Compass, Building2, Check } from 'lucide-react'
import { useAuth, type AccountType } from '@/context/AuthContext'
import AuthShell from './AuthShell'
import { bookingReturn } from './bookingReturn'
import PasswordField from './PasswordField'

const ACCOUNT_TYPES: {
  value: AccountType
  label: string
  blurb: string
  icon: typeof Compass
}[] = [
  { value: 'traveler', label: 'Traveller', blurb: 'Plan trips, save places and request bookings.', icon: Compass },
  { value: 'business', label: 'Business', blurb: 'List your agency, hotel or activity.', icon: Building2 },
]

export default function RegisterPage() {
  const { signUp, enabled } = useAuth()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const booking = bookingReturn(params)
  const login = booking ? `/auth/login?next=${encodeURIComponent(booking)}` : '/auth/login'
  const [accountType, setAccountType] = useState<AccountType>(
    params.get('type') === 'business' ? 'business' : 'traveler',
  )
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
    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    setBusy(true)
    try {
      const { error, signedIn } = await signUp(name.trim(), email.trim(), password, accountType, booking)
      if (error) setError(error)
      else if (signedIn) navigate(booking || (accountType === 'business' ? '/business' : '/'), { replace: true })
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
      subtitle="Choose how you’ll use NepalBuddy."
    >
      {!enabled && (
        <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
          Registration is unavailable right now. You can still{' '}
          <Link to="/" className="font-semibold underline">browse as a guest</Link> and save places on this device.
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
          <Link to={login} className="mt-3 block font-semibold underline">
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
                <label
                  key={value}
                  className={
                    'relative cursor-pointer rounded-xl border p-3 transition focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand-600 ' +
                    (active
                      ? 'border-brand-500 bg-brand-50 ring-1 ring-brand-500'
                      : 'border-ink-200 bg-white hover:border-ink-300')
                  }
                >
                  <input
                    type="radio"
                    name="accountType"
                    value={value}
                    checked={active}
                    onChange={() => setAccountType(value)}
                    className="sr-only"
                  />
                  <Icon size={18} aria-hidden="true" className={active ? 'text-brand-600' : 'text-ink-400'} />
                  {active && <Check size={16} aria-hidden="true" className="absolute right-3 top-3 text-brand-600" />}
                  <span className="mt-1.5 block text-sm font-semibold text-ink-900">{label}</span>
                  <span className="mt-0.5 block text-xs leading-snug text-ink-500">{blurb}</span>
                </label>
              )
            })}
          </div>

          <form onSubmit={submit} className="space-y-3">
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-ink-600">{nameLabel}</span>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="nb-auth"
                name="name"
                autoComplete={accountType === 'business' ? 'organization' : 'name'}
              />
            </label>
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
              hint="At least 6 characters"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              name="password"
              autoComplete="new-password"
            />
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
            <Link to={login} className="font-semibold text-brand-600 hover:text-brand-700">
              Sign in
            </Link>
          </p>
        </>
      )}

    </AuthShell>
  )
}
