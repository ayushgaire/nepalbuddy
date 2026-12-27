import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Plus, MapPin, Calendar, Users, Trash2, Loader2, Map } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { listTrips, createTrip, deleteTrip, listTripItems, type Trip } from '@/lib/trips'
import Seo from '@/components/Seo'

interface TripRow extends Trip {
  itemCount: number
}

export default function TripsPage() {
  const { user, loading } = useAuth()
  const navigate = useNavigate()
  const [trips, setTrips] = useState<TripRow[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [creating, setCreating] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)

  useEffect(() => {
    if (!user) return
    let cancelled = false
    ;(async () => {
      try {
        const rows = await listTrips()
        const withCounts = await Promise.all(
          rows.map(async (t) => ({ ...t, itemCount: (await listTripItems(t.id)).length })),
        )
        if (!cancelled) setTrips(withCounts)
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Could not load your trips.')
      }
    })()
    return () => {
      cancelled = true
    }
  }, [user])

  if (loading) return <div className="container-px py-24 text-center text-ink-400">Loading…</div>
  if (!user) return <Navigate to="/auth/login" replace />

  async function handleCreate() {
    if (!user) return
    setCreating(true)
    setError(null)
    try {
      const trip = await createTrip(user.id)
      navigate(`/trips/${trip.id}`)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not create a trip.')
      setCreating(false)
    }
  }

  async function handleDelete(id: string) {
    try {
      await deleteTrip(id)
      setTrips((prev) => (prev ? prev.filter((t) => t.id !== id) : prev))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not delete the trip.')
    } finally {
      setConfirmDelete(null)
    }
  }

  return (
    <div className="pt-16">
      <Seo title="Your trips" noindex />
      <div className="border-b border-ink-900/[0.07] bg-white">
        <div className="container-px flex flex-wrap items-end justify-between gap-4 py-10">
          <div>
            <p className="eyebrow mb-2 inline-flex items-center gap-2">
              <Map size={14} /> Your trips
            </p>
            <h1 className="font-display text-3xl font-bold text-ink-900 sm:text-4xl">Your Nepal trips</h1>
            <p className="mt-2 max-w-2xl text-ink-500">
              Build a day-by-day itinerary from the places you've saved, and add your own budget estimates. Share a
              read-only link when you want a second opinion.
            </p>
          </div>
          <button onClick={handleCreate} disabled={creating} className="btn-primary px-5 py-2.5 disabled:opacity-60">
            {creating ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
            New trip
          </button>
        </div>
      </div>

      <div className="container-px py-10">
        {error && (
          <p className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
        )}

        {trips === null ? (
          <p className="py-16 text-center text-ink-400">Loading your trips…</p>
        ) : trips.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-ink-900/15 bg-white py-16 text-center">
            <h2 className="font-display text-lg font-bold text-ink-900">No trips yet</h2>
            <p className="mx-auto mt-1 max-w-sm text-sm text-ink-500">
              Create your first trip, then add destinations, hotels and activities into days.
            </p>
            <button onClick={handleCreate} disabled={creating} className="btn-primary mx-auto mt-5 px-5 py-2.5 disabled:opacity-60">
              <Plus size={16} /> Start a trip
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
            {trips.map((t) => (
              <div
                key={t.id}
                className="group relative rounded-2xl border border-ink-900/[0.07] bg-white p-4 shadow-card transition hover:-translate-y-0.5 hover:shadow-lift sm:p-5"
              >
                <Link to={`/trips/${t.id}`} className="block">
                  <h3 className="font-display text-lg font-bold text-ink-900 group-hover:text-brand-600">
                    {t.title}
                  </h3>
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-ink-500">
                    <span className="inline-flex items-center gap-1">
                      <MapPin size={12} /> {t.itemCount} {t.itemCount === 1 ? 'place' : 'places'}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users size={12} /> {t.party_size}
                    </span>
                    {t.start_date && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar size={12} /> {new Date(t.start_date).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                  {t.share_token && (
                    <span className="mt-3 inline-block rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                      Shared link active
                    </span>
                  )}
                </Link>

                {confirmDelete === t.id ? (
                  <div className="mt-4 flex items-center gap-2 border-t border-ink-900/5 pt-3">
                    <span className="text-xs text-ink-500">Delete this trip?</span>
                    <button onClick={() => handleDelete(t.id)} className="text-xs font-bold text-red-600 hover:underline">
                      Yes
                    </button>
                    <button onClick={() => setConfirmDelete(null)} className="text-xs font-semibold text-ink-500 hover:underline">
                      No
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setConfirmDelete(t.id)}
                    aria-label="Delete trip"
                    className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full text-ink-300 opacity-100 transition hover:bg-red-50 hover:text-red-500 sm:opacity-0 sm:group-hover:opacity-100"
                  >
                    <Trash2 size={15} />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
