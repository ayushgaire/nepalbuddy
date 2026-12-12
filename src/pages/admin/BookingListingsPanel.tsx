import { useEffect, useState, type FormEvent } from 'react'
import { activities } from '@/data/activities'
import { agencies } from '@/data/agencies'
import { hotels } from '@/data/hotels'
import { type BookingKind, formatEventSession } from '@/context/BookingListings'
import { listProviders, type Provider } from '@/lib/admin'
import { supabase } from '@/lib/supabase'

const catalog = { hotel: hotels, activity: activities, agency: agencies }
const input = 'block w-full rounded-lg border border-ink-900/15 bg-white px-3 py-2 text-sm'

interface Mapping {
  kind: BookingKind
  slug: string
  title: string
  provider_id: string
  event_start: string | null
}

export default function BookingListingsPanel() {
  const [kind, setKind] = useState<BookingKind>('hotel')
  const [providers, setProviders] = useState<Provider[]>([])
  const [mappings, setMappings] = useState<Mapping[]>([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const eligible = providers.filter((provider) => provider.status === 'verified' && (
    kind === 'hotel' || kind === 'agency'
      ? provider.type === kind
      : ['activity', 'tour', 'agency'].includes(provider.type)
  ))

  useEffect(() => {
    let active = true
    async function load() {
      try {
        if (!supabase) return
        const [rows, result] = await Promise.all([
          listProviders(),
          supabase.from('booking_listing_links').select('kind, slug, title, provider_id, event_start').order('title'),
        ])
        if (result.error) throw result.error
        if (!active) return
        setProviders(rows)
        setMappings(result.data as Mapping[])
      } catch {
        if (active) setError('Booking mappings could not be loaded.')
      } finally {
        if (active) setLoading(false)
      }
    }
    void load()
    return () => { active = false }
  }, [])

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase || busy) return
    const values = new FormData(event.currentTarget)
    const slug = String(values.get('slug'))
    const listing = kind === 'event' ? null : catalog[kind].find((item) => item.slug === slug)
    if (kind !== 'event' && !listing) return
    const record = {
      kind,
      slug,
      title: listing?.name ?? String(values.get('title')).trim(),
      provider_id: String(values.get('provider')),
      event_start: kind === 'event' ? `${values.get('session')}:00+05:45` : null,
      official_url: kind === 'event' ? String(values.get('url')).trim() : null,
    }
    setBusy(true)
    setError('')
    setMessage('')
    try {
      const { error } = await supabase.from('booking_listing_links').upsert(record, { onConflict: 'kind,slug' })
      if (error) throw error
      setMappings((rows) => [...rows.filter((row) => row.kind !== kind || row.slug !== slug), record])
      setMessage('Listing saved. The operator can enable requests in the business dashboard.')
    } catch {
      setError('Could not save the listing. Check the provider, slug, date, and official HTTPS link.')
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <p>Loading booking mappings…</p>

  return (
    <section className="space-y-4">
      <h2 className="text-lg font-semibold">Booking listings</h2>
      <p className="text-sm">Connect a curated listing to its verified provider. Add a separate entry for each scheduled event session.</p>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      {message && <p role="status" className="text-sm">{message}</p>}
      <form onSubmit={save}>
        <fieldset disabled={busy} className="max-w-xl space-y-3">
          <label className="block text-sm">Listing type
            <select className={input} value={kind} onChange={(event) => setKind(event.target.value as BookingKind)}>
              <option value="hotel">Hotel</option><option value="activity">Activity</option>
              <option value="agency">Agency</option><option value="event">Event</option>
            </select>
          </label>
          {kind === 'event' ? (
            <>
              <label className="block text-sm">Event session slug
                <input name="slug" required pattern="[a-z0-9\x2d]{1,100}" className={input} placeholder="pokhara-concert-2027-02-15" />
              </label>
              <label className="block text-sm">Event title<input name="title" required maxLength={180} className={input} /></label>
              <label className="block text-sm">Starts in Nepal time<input name="session" type="datetime-local" required className={input} /></label>
              <label className="block text-sm">Official event booking or enquiry URL<input name="url" type="url" required className={input} placeholder="https://" /></label>
            </>
          ) : (
            <label className="block text-sm">Curated listing
              <select key={kind} defaultValue="" name="slug" required className={input}>
                <option value="">Choose a listing</option>
                {catalog[kind].map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}
              </select>
            </label>
          )}
          <label className="block text-sm">Verified operator
            <select key={kind} defaultValue="" name="provider" required className={input}>
              <option value="">Choose the operator</option>
              {eligible.map((provider) => <option key={provider.id} value={provider.id}>{provider.name}</option>)}
            </select>
          </label>
          <button type="submit" className="btn-primary">Save listing</button>
        </fieldset>
      </form>
      <ul className="divide-y divide-ink-900/10 text-sm">
        {mappings.map((mapping) => (
          <li key={`${mapping.kind}/${mapping.slug}`} className="py-2">
            {mapping.title} · {providers.find((provider) => provider.id === mapping.provider_id)?.name ?? 'Provider unavailable'}
            {mapping.event_start && ` · ${formatEventSession(mapping.event_start)}`}
          </li>
        ))}
      </ul>
    </section>
  )
}
