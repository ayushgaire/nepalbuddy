import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

interface BookingRequest {
  id: string
  provider_name: string
  guest_email: string
  start_date: string
  end_date: string | null
  guests: number
  details: string
  status: 'pending' | 'confirmed' | 'declined' | 'cancelled'
  confirmation_details: string | null
}

const labels = {
  pending: 'Awaiting provider',
  confirmed: 'Confirmed',
  declined: 'Declined',
  cancelled: 'Cancelled',
}

export default function BookingRequests({ userId, inbox = false }: { userId: string; inbox?: boolean }) {
  const [rows, setRows] = useState<BookingRequest[]>([])
  const [revision, setRevision] = useState(0)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [confirming, setConfirming] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    const client = supabase
    async function load() {
      setLoading(true)
      setError('')
      try {
        if (!client) throw new Error('No backend')
        const query = client.from('booking_requests').select(
          'id, provider_name, guest_email, start_date, end_date, guests, details, status, confirmation_details',
        )
        if (inbox) {
          const { data, error } = await client.from('providers').select('id').eq('owner_id', userId)
          if (error) throw error
          if (!data?.length) {
            if (active) setRows([])
            return
          }
          query.in('provider_id', data.map((provider) => provider.id))
        } else {
          query.eq('traveler_id', userId)
        }
        const { data, error } = await query.order('created_at', { ascending: false })
        if (error) throw error
        if (active) setRows(data as BookingRequest[])
      } catch {
        if (active) setError('Booking requests are unavailable right now.')
      } finally {
        if (active) setLoading(false)
      }
    }
    void load()
    return () => { active = false }
  }, [userId, inbox, revision])

  async function decide(id: string, status: BookingRequest['status'], details?: string) {
    if (!supabase || busy) return
    setBusy(true)
    setError('')
    try {
      const { error } = await supabase.rpc('decide_provider_booking', {
        p_id: id, p_status: status, p_confirmation_details: details ?? null,
      })
      if (error) throw error
      setConfirming(null)
      setRevision((current) => current + 1)
    } catch {
      setError('This request could not be updated. Refresh the list before trying again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="rounded-2xl border border-ink-900/10 bg-white p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-semibold text-ink-900">{inbox ? 'Incoming bookings' : 'Your bookings'}</h2>
        <button type="button" className="text-sm underline" onClick={() => setRevision((current) => current + 1)}>Refresh</button>
      </div>
      {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
      {loading ? <p className="mt-3 text-sm">Loading bookings…</p> : !error && rows.length === 0 ? (
        <p className="mt-3 text-sm text-ink-600">No bookings yet.</p>
      ) : (
        <ul className="mt-3 divide-y divide-ink-900/10">
          {rows.map((row) => (
            <li key={row.id} className="space-y-2 py-3 text-sm">
              <p className="font-semibold">{row.provider_name} · {labels[row.status]}</p>
              <p>{row.start_date}{row.end_date && ` to ${row.end_date}`} · {row.guests} guests</p>
              <p className="break-words">{row.details}</p>
              <p className="break-all text-xs text-ink-600">Reference {row.id}</p>
              {inbox && <a className="break-all underline" href={`mailto:${encodeURIComponent(row.guest_email)}`}>{row.guest_email}</a>}
              {row.confirmation_details && <p className="whitespace-pre-wrap break-words">{row.confirmation_details}</p>}
              {row.status === 'pending' && (
                inbox ? (
                  <div className="space-y-2">
                    <div className="flex flex-wrap gap-2">
                      <button type="button" disabled={busy} className="btn-primary" onClick={() => setConfirming(row.id)}>Prepare confirmation</button>
                      <button type="button" disabled={busy} className="btn-ghost" onClick={() => void decide(row.id, 'declined')}>Decline</button>
                    </div>
                    {confirming === row.id && (
                      <form className="space-y-2" onSubmit={(event) => {
                        event.preventDefault()
                        void decide(row.id, 'confirmed', String(new FormData(event.currentTarget).get('confirmation')))
                      }}>
                        <label className="block">Reservation reference, agreed price and cancellation terms
                          <textarea name="confirmation" required maxLength={500} className="block w-full rounded-lg border border-ink-900/20 p-2" />
                        </label>
                        <label className="flex items-start gap-2">
                          <input type="checkbox" required />
                          I reserved the requested room or spots and the traveler agreed to the terms.
                        </label>
                        <button disabled={busy} className="btn-primary" type="submit">Confirm booking</button>
                      </form>
                    )}
                  </div>
                ) : (
                  <button type="button" disabled={busy} className="btn-ghost" onClick={() => void decide(row.id, 'cancelled')}>Cancel request</button>
                )
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
