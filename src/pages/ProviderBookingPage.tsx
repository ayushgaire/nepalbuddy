import { useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { formatEventSession, useBookingListings, type BookingListing } from '@/context/BookingListings'
import { supabase } from '@/lib/supabase'

const field = 'mt-1.5 block min-h-12 w-full rounded-xl border border-line bg-white px-3 py-2 text-base sm:text-sm'

export default function ProviderBookingPage() {
  const { kind, slug } = useParams()
  const { listings, loading } = useBookingListings()
  const { user, loading: authLoading } = useAuth()
  const listing = listings.find((entry) => entry.kind === kind && entry.slug === slug)

  return (
    <section className="container-px mx-auto max-w-xl py-24">
      {loading || authLoading ? <p>Loading booking details…</p> : !listing?.accepts_requests ? (
        <>
          <h1 className="summit-title summit-compact">Booking <em>unavailable</em></h1>
          <p className="mt-3 text-muted">This listing is currently unavailable for requests.</p>
          <Link className="btn-primary mt-6" to="/activities">Browse providers</Link>
        </>
      ) : (
        <>
          <h1 className="summit-title summit-compact">{listing.title}</h1>
          <p className="mt-2 text-sm">{listing.provider_name} checks availability and confirms your request here. Any payment is arranged with the provider.</p>
          {listing.event_start && <p className="mt-2 text-sm font-semibold">{formatEventSession(listing.event_start)}</p>}
          {user ? (
            <BookingForm key={`${user.id}/${kind}/${slug}`} listing={listing} />
          ) : (
            <Link className="btn-primary mt-4 inline-flex" to={`/auth/login?next=${encodeURIComponent(`/book/${kind}/${slug}`)}`}>
              Sign in to request
            </Link>
          )}
        </>
      )}
    </section>
  )
}

function BookingForm({ listing }: { listing: BookingListing }) {
  const [requestKey] = useState(() => crypto.randomUUID())
  const [reference, setReference] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const hotel = listing.kind === 'hotel'

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase || busy) return
    const values = new FormData(event.currentTarget)
    if (hotel && String(values.get('end')) <= String(values.get('start'))) {
      setError('Check-out must be after check-in.')
      return
    }
    setBusy(true)
    setError('')
    try {
      const { data, error } = await supabase.rpc('request_provider_booking', {
        p_request_key: requestKey,
        p_kind: listing.kind,
        p_slug: listing.slug,
        p_start_date: values.get('start'),
        p_end_date: values.get('end'),
        p_guests: Number(values.get('guests')),
        p_details: values.get('details'),
        p_consent: values.has('consent'),
      })
      if (error?.message === 'provider_unavailable') setError('This listing is no longer accepting requests.')
      else if (error?.message === 'invalid_request') setError('Check your dates, group size, and request details.')
      else if (error || !data) throw error ?? new Error('No booking reference')
      else setReference(data as string)
    } catch {
      setError('We couldn’t verify submission. Retry this form to use the same request reference.')
    } finally {
      setBusy(false)
    }
  }

  if (reference) return (
    <div className="mt-5 space-y-2 text-sm" role="status">
      <p className="font-semibold">Awaiting provider</p>
      <p>Reference {reference}</p>
      <Link to="/account" className="underline">Track your booking in Your account</Link>
    </div>
  )

  return (
    <form onSubmit={submit} className="mt-5">
      <fieldset disabled={busy} className="space-y-3">
        {listing.kind !== 'event' && (
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-sm">{hotel ? 'Check-in' : 'Preferred date'}
              <input name="start" type="date" required className={field} />
            </label>
            {hotel && <label className="text-sm">Check-out<input name="end" type="date" required className={field} /></label>}
          </div>
        )}
        <label className="block text-sm">Guests
          <input name="guests" type="number" min="1" max="50" defaultValue="2" required className={field} />
        </label>
        <label className="block text-sm">Notes for the provider (optional)
          <textarea name="details" maxLength={500} rows={2} className={field} />
        </label>
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" name="consent" required className="mt-1" />
          Share my account email and request details with this provider.
        </label>
        <button type="submit" className="btn-primary">{busy ? 'Sending…' : 'Send request'}</button>
      </fieldset>
      {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
    </form>
  )
}
