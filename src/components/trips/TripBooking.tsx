import { useState } from 'react'
import { Send } from 'lucide-react'
import BookingModal from '@/components/BookingModal'
import { getDestination } from '@/data/destinations'
import type { Destination } from '@/data/types'
import type { Trip, TripItem } from '@/lib/trips'
import { card, heading } from './styles'

interface TripBookingProps {
  trip: Trip
  items: TripItem[]
}

/* Request a booking for the treks a traveller has saved in this trip. The trip's
   start date and party size travel with each request so the matched trek is
   booked without re-entering what the trip already holds. Treks carry no live
   availability, so every one is a clearly-labelled request — confirmation
   pending, no payment, nothing invented. */
export default function TripBooking({ trip, items }: TripBookingProps) {
  const [openSlug, setOpenSlug] = useState<string | null>(null)

  const treks = Array.from(new Set(items.filter((i) => i.kind === 'destination').map((i) => i.slug)))
    .map(getDestination)
    .filter((d): d is Destination => !!d && d.category === 'Treks')

  if (treks.length === 0) return null

  const open = openSlug ? getDestination(openSlug) : null

  return (
    <section id="book" aria-labelledby="book-title" className={`${card} p-4 sm:p-5`}>
      <h2 id="book-title" className={heading}>Request a booking</h2>
      <p className="mt-1 text-sm text-hub-muted">
        Send a verified local operator the trek, your dates and group size. It&apos;s a request, not a reservation —
        confirmation pending, and no payment is taken here.
      </p>
      <ul className="mt-4 space-y-2">
        {treks.map((d) => (
          <li
            key={d.slug}
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-hub-line bg-hub-bg px-3 py-2.5"
          >
            <span className="min-w-0 font-semibold text-hub-ink">{d.shortName ?? d.name}</span>
            <button
              type="button"
              onClick={() => setOpenSlug(d.slug)}
              className="btn-primary inline-flex shrink-0 px-3 py-2 text-sm"
            >
              <Send size={15} aria-hidden /> Request
            </button>
          </li>
        ))}
      </ul>
      {open && (
        <BookingModal
          subject={{ kind: 'destination', slug: open.slug, label: open.name }}
          prefill={{ date: trip.start_date, partySize: trip.party_size }}
          onClose={() => setOpenSlug(null)}
        />
      )}
    </section>
  )
}
