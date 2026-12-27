import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarCheck, Send } from 'lucide-react'
import BookingModal, { type BookingPrefill } from '@/components/BookingModal'
import { useBookingListings } from '@/context/BookingListings'
import type { InquirySubjectKind } from '@/lib/inquiries'
import { card } from './ui'

interface TrekBookingProps {
  kind: InquirySubjectKind
  slug: string
  label: string
  /** Dates and party size to carry into the request, e.g. from a saved trip. */
  prefill?: BookingPrefill
}

/* One booking entry point that stays honest about what NepalBuddy can offer:

   - If a verified provider has registered a bookable listing for this item, we
     link to its booking page, where the provider shows its own real availability
     and confirms the request.
   - Otherwise — guided treks have no live inventory on NepalBuddy — we open a
     booking REQUEST: confirmation pending, no payment, and no invented
     availability or price.

   Either way the destination, trek id and any trip dates / party size travel
   with the request so the traveller doesn't re-enter what we already know. */
export default function TrekBooking({ kind, slug, label, prefill }: TrekBookingProps) {
  const [open, setOpen] = useState(false)
  const { listings } = useBookingListings()
  // Provider listings are keyed by their own (kind, slug). Destination/trek
  // slugs live in a separate namespace and are never provider-bookable, so this
  // only resolves for the hotels / activities / events that have real listings.
  const providerListing = listings.find((l) => l.slug === slug && l.accepts_requests)

  if (providerListing) {
    return (
      <div className={`${card} p-4 sm:p-5`}>
        <p className="font-semibold text-hub-ink">Book with {providerListing.provider_name}</p>
        <p className="mt-1 text-sm text-hub-muted">
          The operator shows its real availability and price on its booking page, and confirms your request there.
          No payment is taken on NepalBuddy.
        </p>
        <Link to={`/book/${providerListing.kind}/${providerListing.slug}`} className="btn-primary mt-3 inline-flex">
          <CalendarCheck size={16} aria-hidden /> Check availability
        </Link>
      </div>
    )
  }

  return (
    <div className={`${card} p-4 sm:p-5`}>
      <p className="font-semibold text-hub-ink">Book this trek</p>
      <p className="mt-1 text-sm text-hub-muted">
        There&apos;s no live availability to show for a guided trek. Send a booking request and a verified local
        operator confirms the dates, group size and price with you. It&apos;s a request, not a reservation —
        confirmation pending, and no payment is taken here.
      </p>
      <button type="button" onClick={() => setOpen(true)} className="btn-primary mt-3 inline-flex">
        <Send size={16} aria-hidden /> Request this trek
      </button>
      {open && (
        <BookingModal subject={{ kind, slug, label }} prefill={prefill} onClose={() => setOpen(false)} />
      )}
    </div>
  )
}
