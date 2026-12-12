import { ExternalLink, Phone, Mail, MessageCircle, Globe } from 'lucide-react'
import type { BookingInfo } from '@/data/types'

const telHref = (v: string) => `tel:${v.replace(/[^\d+]/g, '')}`
const waHref = (v: string) => `https://wa.me/${v.replace(/[^\d]/g, '')}`

const chip =
  'inline-flex items-center gap-1 rounded-full border border-ink-900/10 px-2.5 py-1 text-[11px] font-semibold text-ink-600 transition hover:border-brand-400 hover:text-brand-600'

/**
 * The primary "Direct Book" button plus secondary contact actions, shared by every
 * stay, activity and agency listing. For bookingKind 'request' it shows a short note
 * ("Booking request" / "Confirm with the provider") under the button.
 */
export default function BookingActions({
  info,
  name,
  label = 'Direct Book',
}: {
  info: BookingInfo
  name: string
  label?: string
}) {
  const note = info.bookingKind === 'request' ? info.bookingNote ?? 'Confirm with the provider' : null
  const hasContacts = Boolean(info.phones?.length || info.whatsapp || info.email || info.officialUrl)

  return (
    <div>
      <a
        href={info.bookingUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${label} — ${name}`}
        className="btn-primary flex w-full items-center justify-center gap-1.5 px-2 py-2.5 text-center text-[13px] sm:text-sm"
      >
        <span>{label}</span> <ExternalLink size={14} className="shrink-0" aria-hidden="true" />
      </a>
      {note && <p className="mt-1.5 text-center text-[11px] font-semibold text-ink-400">{note}</p>}

      {hasContacts && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {info.phones?.map((p) => (
            <a key={p.value} href={telHref(p.value)} className={chip} title={`Call ${p.value}`}>
              <Phone size={12} /> {p.label ?? 'Call'}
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
          {info.officialUrl && (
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
