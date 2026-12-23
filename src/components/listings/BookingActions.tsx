import { Link } from 'react-router-dom'
import { useBookingListings, type BookingKind } from '@/context/BookingListings'
import { ExternalLink, Phone, Mail, MessageCircle, Globe } from 'lucide-react'
import type { BookingInfo } from '@/data/types'

const telHref = (v: string) => `tel:${v.replace(/[^\d+]/g, '')}`
const waHref = (v: string) => `https://wa.me/${v.replace(/[^\d]/g, '')}`

const chip =
  'inline-flex items-center gap-1 rounded-full border border-ink-900/10 px-2.5 py-1 text-[11px] font-semibold text-ink-600 transition hover:border-brand-400 hover:text-brand-600'

export default function BookingActions({
  info,
  name,
  kind,
  slug,
  label = info.bookingKind === 'book' ? 'Book on their site' : 'Contact provider',
}: {
  info: BookingInfo
  name: string
  kind: BookingKind
  slug: string
  label?: string
}) {
  const { listings } = useBookingListings()
  const acceptsRequests = listings.some((listing) => listing.kind === kind && listing.slug === slug && listing.accepts_requests)
  const note = info.bookingKind === 'request' ? info.bookingNote ?? 'Confirm with the provider' : null
  const hasContacts = Boolean(info.phones?.length || info.whatsapp || info.email || (info.officialUrl && !acceptsRequests))

  return (
    <div>
      {acceptsRequests ? (
        <>
          <Link
            to={`/book/${kind}/${slug}`}
            aria-label={`Request on NepalBuddy — ${name}`}
            className="btn-primary flex w-full justify-center px-2 py-2.5 text-center text-[13px] sm:text-sm"
          >
            Request on NepalBuddy
          </Link>
          <a href={info.officialUrl ?? info.bookingUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1 text-xs font-semibold underline">
            Provider website <ExternalLink size={12} aria-hidden="true" />
          </a>
        </>
      ) : (
        <>
          <a
            href={info.bookingUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${label} — ${name}`}
            // Outlined, not solid: a list of 40 cards shouldn't be a wall of orange.
            className="btn flex w-full items-center justify-center gap-1.5 border border-brand-500 bg-white px-2 py-2.5 text-center text-[13px] text-brand-700 hover:bg-brand-50 sm:text-sm"
          >
            <span>{label}</span> <ExternalLink size={14} className="shrink-0" aria-hidden="true" />
          </a>
          {note && <p className="mt-1.5 text-center text-[11px] font-semibold text-ink-400">{note}</p>}
        </>
      )}

      {hasContacts && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {info.phones?.map((p, i, all) => (
            <a
              key={p.value}
              href={telHref(p.value)}
              className={chip}
              title={`Call ${p.value}`}
              aria-label={`Call ${name} on ${p.value}`}
            >
              {/* Two unlabelled numbers used to read "Call · Call"; a second one now
                  shows its last digits so the buttons can be told apart. */}
              <Phone size={12} /> {p.label ?? (all.length > 1 && i > 0 ? `Call …${p.value.replace(/\D/g, '').slice(-4)}` : 'Call')}
            </a>
          ))}
          {info.whatsapp && (
            <a href={waHref(info.whatsapp)} target="_blank" rel="noopener noreferrer" className={chip} title={`WhatsApp ${info.whatsapp}`}>
              <MessageCircle size={12} /> WhatsApp
            </a>
          )}
          {info.email && (
            <a href={`mailto:${info.email}`} className={chip} title={info.email}>
              <Mail size={12} /> Email
            </a>
          )}
          {info.officialUrl && !acceptsRequests && (
            <a href={info.officialUrl} target="_blank" rel="noopener noreferrer" className={chip} title="Official site">
              <Globe size={12} /> Official site
            </a>
          )}
        </div>
      )}

      {info.sources?.length ? (
        <div className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1">
          {info.sources.map((s) => (
            <a
              key={s.url}
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[11px] font-medium text-ink-400 underline-offset-2 hover:text-brand-600 hover:underline"
            >
              {s.label}
            </a>
          ))}
        </div>
      ) : null}
    </div>
  )
}
