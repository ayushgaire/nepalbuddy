import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, BadgeCheck, CalendarDays, Clock, MapPin, RefreshCw, Users } from 'lucide-react'
import Seo from '@/components/Seo'
import SmartImage from '@/components/SmartImage'
import ReportError from '@/components/ReportError'
import BookingModal, { type BookingSubject, type BookingPrefill } from '@/components/BookingModal'
import AvailabilityBadge from '@/components/experiences/AvailabilityBadge'
import type { InquirySubjectKind } from '@/lib/inquiries'
import {
  getPublishedExperience, availabilityOf, openFutureDepartures, seatsLeft, departurePriceCents,
  formatPrice, formatDate, formatDuration, type Experience, type ExperienceType, type ExperienceDeparture,
} from '@/lib/experiences'

const COVER_FALLBACK = 'linear-gradient(135deg, #e8d9cc 0%, #cbb6a3 55%, #b7c4c0 100%)'

/** Map an operator listing type to the enquiry subject kind the operator inbox understands. */
function subjectKindFor(type: ExperienceType): InquirySubjectKind {
  if (type === 'stay') return 'hotel'
  if (type === 'tour' || type === 'trek') return 'tour'
  if (type === 'activity' || type === 'experience') return 'activity'
  return 'general'
}

type State =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'notfound' }
  | { status: 'ready'; e: Experience }

export default function ExperienceDetailPage() {
  const { id } = useParams()
  const [state, setState] = useState<State>({ status: 'loading' })
  const [booking, setBooking] = useState<BookingPrefill | null>(null)

  async function load() {
    if (!id) return setState({ status: 'notfound' })
    setState({ status: 'loading' })
    try {
      const e = await getPublishedExperience(id)
      setState(e ? { status: 'ready', e } : { status: 'notfound' })
    } catch {
      setState({ status: 'error' })
    }
  }
  useEffect(() => {
    void load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  if (state.status === 'loading') {
    return <div className="container-px mx-auto max-w-3xl py-28 text-center text-ink-400">Loading experience…</div>
  }
  if (state.status === 'error') {
    return (
      <div className="container-px mx-auto max-w-3xl py-28">
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
          <span>We couldn’t load this experience.</span>
          <button onClick={load} className="inline-flex items-center gap-1.5 font-semibold"><RefreshCw size={14} /> Try again</button>
        </div>
      </div>
    )
  }
  if (state.status === 'notfound') {
    return (
      <div className="container-px mx-auto max-w-3xl py-28 text-center">
        <h1 className="font-display text-2xl font-bold text-ink-900">Experience not found</h1>
        <p className="mt-2 text-ink-600">It may have been removed or is no longer published.</p>
        <Link to="/experiences" className="btn-primary mt-6 inline-flex text-sm">Browse experiences</Link>
      </div>
    )
  }

  const { e } = state
  const a = availabilityOf(e)
  const open = openFutureDepartures(e)
  const subject: BookingSubject = {
    kind: subjectKindFor(e.type),
    slug: e.slug,
    label: `${e.title} — ${e.provider.name}`,
    providerId: e.provider.id,
  }

  return (
    <div className="pt-16">
      <Seo title={`${e.title} — ${e.provider.name}`} description={e.summary ?? `Request ${e.title} with ${e.provider.name}, a verified operator on NepalBuddy.`} noindex />

      <div className="relative aspect-[21/9] max-h-[420px] w-full overflow-hidden bg-ink-900/5">
        <SmartImage src={e.cover_url ?? ''} alt="" gradient={COVER_FALLBACK} eager className="h-full w-full" imgClassName="h-full w-full object-cover" />
      </div>

      <div className="container-px mx-auto max-w-3xl py-8">
        <Link to="/experiences" className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-500 hover:text-ink-900">
          <ArrowLeft size={15} /> All experiences
        </Link>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-ink-900/5 px-2.5 py-1 text-[11px] font-semibold capitalize text-ink-600">{e.type}</span>
          <AvailabilityBadge a={a} />
        </div>

        <h1 className="mt-3 font-display text-3xl font-bold leading-tight text-ink-900">{e.title}</h1>
        <p className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-ink-700">
          {e.provider.name}
          <span className="inline-flex items-center gap-0.5 text-emerald-700"><BadgeCheck size={14} aria-hidden /> Verified operator</span>
        </p>

        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-500">
          {e.location && <span className="inline-flex items-center gap-1"><MapPin size={14} /> {e.location}</span>}
          {e.duration_days && <span className="inline-flex items-center gap-1"><Clock size={14} /> {formatDuration(e.duration_days)}</span>}
          <span className="inline-flex items-center gap-1"><Users size={14} /> up to {e.max_guests}</span>
        </div>

        <p className="mt-4 text-lg text-ink-800">
          <span className="text-ink-400">from</span> <span className="font-bold">{formatPrice(e.currency, a.fromCents)}</span>{' '}
          <span className="text-sm text-ink-400">{e.pricing_unit.replace('_', ' ')}</span>
        </p>

        {e.description && <p className="mt-6 whitespace-pre-wrap leading-relaxed text-ink-700">{e.description}</p>}

        {/* Availability */}
        <section className="mt-8" aria-labelledby="dates">
          <h2 id="dates" className="flex items-center gap-2 font-display text-xl font-bold text-ink-900">
            <CalendarDays size={18} className="text-brand-600" /> Available dates
          </h2>

          {open.length === 0 ? (
            <div className="mt-3 rounded-2xl border border-ink-900/10 bg-canvas p-5">
              <p className="text-sm text-ink-700">No set departures right now. Send a request with your preferred dates and the operator will reply.</p>
              <button onClick={() => setBooking({ partySize: 2 })} className="btn-primary mt-4 text-sm">Request to book</button>
            </div>
          ) : (
            <ul className="mt-3 space-y-2">
              {open.map((d) => (
                <DepartureRow key={d.id} e={e} d={d} onRequest={(date) => setBooking({ date, partySize: 2 })} />
              ))}
            </ul>
          )}
        </section>

        <p className="mt-6 rounded-xl bg-canvas p-4 text-xs leading-relaxed text-ink-500">
          Requesting sends an enquiry to <strong>{e.provider.name}</strong> — it is not a confirmed booking and no
          payment is taken here. The operator confirms availability and arranges any payment with you directly.
          Signed-in travellers can track requests under <Link to="/account" className="font-semibold underline">Your account</Link>.
        </p>

        <div className="mt-3"><ReportError context={`Experience: ${e.title}`} /></div>
      </div>

      {booking && <BookingModal subject={subject} prefill={booking} onClose={() => setBooking(null)} />}
    </div>
  )
}

function DepartureRow({
  e, d, onRequest,
}: {
  e: Experience
  d: ExperienceDeparture
  onRequest: (date: string) => void
}) {
  const left = seatsLeft(d)
  const soldOut = left === 0
  const low = !soldOut && left <= 3
  return (
    <li className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ink-900/10 bg-white p-4">
      <div className="min-w-0">
        <p className="flex items-center gap-1.5 font-semibold text-ink-900">
          <CalendarDays size={15} className="text-brand-600" />
          {formatDate(d.starts_on)}{d.ends_on ? ` → ${formatDate(d.ends_on)}` : ''}
        </p>
        <p className="mt-0.5 text-sm text-ink-600">
          {formatPrice(e.currency, departurePriceCents(e, d))} {e.pricing_unit.replace('_', ' ')}
          {' · '}
          {soldOut ? <span className="font-semibold text-ink-500">Fully booked</span>
            : low ? <span className="font-semibold text-amber-700">Only {left} left</span>
            : <span className="text-ink-500">{left} seats</span>}
        </p>
      </div>
      <button
        onClick={() => onRequest(d.starts_on)}
        disabled={soldOut}
        className="btn-primary px-4 text-sm disabled:cursor-not-allowed disabled:opacity-50"
      >
        {soldOut ? 'Fully booked' : 'Request this date'}
      </button>
    </li>
  )
}
