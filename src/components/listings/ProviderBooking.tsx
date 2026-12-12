import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { supabase } from '@/lib/supabase'

export const HOTEL_TYPES = ['hotel']
export const ACTIVITY_TYPES = ['activity', 'tour']
export const AGENCY_TYPES = ['agency']

const field = 'w-full rounded-lg border border-ink-900/15 bg-white px-3 py-2 text-sm'

interface BookableProvider {
  id: string
  name: string
  type: string
}

export default function ProviderBooking({ types }: { types: string[] }) {
  const { user } = useAuth()
  const [providers, setProviders] = useState<BookableProvider[]>([])
  const [providerId, setProviderId] = useState('')
  const [requestKey, setRequestKey] = useState(() => crypto.randomUUID())
  const [busy, setBusy] = useState(false)
  const [reference, setReference] = useState<string | null>(null)
  const [error, setError] = useState('')
  const selected = providers.find((provider) => provider.id === providerId)

  useEffect(() => {
    let active = true
    supabase?.rpc('list_bookable_providers', { p_types: types }).then(({ data }) => {
      if (active && data) setProviders(data as BookableProvider[])
    })
    return () => { active = false }
  }, [types])

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase || !selected || busy) return
    const values = new FormData(event.currentTarget)
    if (selected.type === 'hotel' && String(values.get('end')) <= String(values.get('start'))) {
      setError('Check-out must be after check-in.')
      return
    }
    setBusy(true)
    setError('')
    try {
      const { data, error } = await supabase.rpc('request_provider_booking', {
        p_request_key: requestKey,
        p_provider_id: selected.id,
        p_start_date: values.get('start'),
        p_end_date: values.get('end') || null,
        p_guests: Number(values.get('guests')),
        p_details: values.get('details'),
        p_consent: values.has('consent'),
      })
      if (error || !data) {
        setError(error?.message === 'provider_unavailable'
          ? 'This provider is no longer accepting requests.'
          : error?.message === 'invalid_request'
            ? 'Check your dates, group size, and request details.'
            : 'We couldn’t verify submission. Retry here to use the same request reference.')
        return
      }
      setReference(data as string)
    } catch {
      setError('We couldn’t verify submission. Retry here to use the same request reference.')
    } finally {
      setBusy(false)
    }
  }

  if (!providers.length) return null

  return (
    <section className="mb-8 rounded-2xl border border-ink-900/10 bg-white p-5">
      <h2 className="font-display text-xl font-bold text-ink-900">Request a booking on NepalBuddy</h2>
      <p className="mt-1 text-sm text-ink-600">The operator checks availability and confirms your booking here. Any payment is arranged with the operator.</p>
      {reference ? (
        <div role="status" className="mt-4 text-sm">
          <p>Request sent. <Link className="font-semibold underline" to="/account">Track your booking in Your account</Link>.</p>
          <button type="button" className="mt-2 underline" onClick={() => {
            setReference(null)
            setRequestKey(crypto.randomUUID())
          }}>Start another request</button>
        </div>
      ) : !user ? (
        <Link to="/auth/login" className="btn-primary mt-4 inline-flex">Sign in to request</Link>
      ) : (
        <form onSubmit={submit} className="mt-4 max-w-xl space-y-3">
          <fieldset disabled={busy} className="space-y-3">
            <label className="block text-sm">Provider
              <select required value={providerId} onChange={(event) => setProviderId(event.target.value)} className={field}>
                <option value="">Choose a verified provider</option>
                {providers.map((provider) => <option key={provider.id} value={provider.id}>{provider.name}</option>)}
              </select>
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-sm">{selected?.type === 'hotel' ? 'Check-in' : 'Preferred date'}
                <input name="start" type="date" required className={field} />
              </label>
              {selected?.type === 'hotel' && (
                <label className="block text-sm">Check-out
                  <input name="end" type="date" required className={field} />
                </label>
              )}
            </div>
            <label className="block text-sm">Guests
              <input name="guests" type="number" min="1" max="50" defaultValue="2" required className={field} />
            </label>
            <label className="block text-sm">Room, event, or service you want
              <textarea name="details" required maxLength={500} rows={2} className={field} />
            </label>
            <label className="flex items-start gap-2 text-sm">
              <input type="checkbox" name="consent" required className="mt-1" />
              Share my account email and request details with this provider.
            </label>
            <button type="submit" className="btn-primary" disabled={!selected}>{busy ? 'Sending…' : 'Send request'}</button>
          </fieldset>
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        </form>
      )}
    </section>
  )
}
