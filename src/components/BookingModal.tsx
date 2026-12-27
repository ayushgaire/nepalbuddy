import { useEffect, useState } from 'react'
import { X, Check, Copy } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { submitInquiry, type InquirySubjectKind } from '@/lib/inquiries'
import { ACCENT, accentAlpha } from '@/lib/palette'

export interface BookingSubject {
  kind: InquirySubjectKind
  slug?: string | null
  label: string
  providerId?: string | null
}

/** Carried over from where the request started (e.g. a saved trip's dates and
    party size) so the traveller doesn't re-type what we already know. */
export interface BookingPrefill {
  date?: string | null
  partySize?: number | null
  message?: string | null
}

export default function BookingModal({
  subject,
  prefill,
  onClose,
}: {
  subject: BookingSubject
  prefill?: BookingPrefill
  onClose: () => void
}) {
  const { user, profile } = useAuth()
  const [reference, setReference] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [form, setForm] = useState({
    name: profile?.full_name ?? '',
    email: user?.email ?? '',
    phone: '',
    date: prefill?.date ?? '',
    people: prefill?.partySize ? String(prefill.partySize) : '2',
    message: prefill?.message ?? '',
    consent: false,
  })

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    // Guard against a double submit (rapid clicks / Enter) creating two requests.
    if (submitting || reference) return
    setError(null)
    if (!form.consent) {
      setError('Please tick the consent box so we can pass your request on.')
      return
    }
    setSubmitting(true)
    const { reference: result, error } = await submitInquiry({
      name: form.name,
      email: form.email,
      phone: form.phone,
      consent: form.consent,
      subjectKind: subject.kind,
      subjectSlug: subject.slug ?? null,
      subjectLabel: subject.label,
      providerId: subject.providerId ?? null,
      travelDate: form.date || null,
      partySize: Number(form.people) || null,
      message: form.message || null,
    })
    setSubmitting(false)
    if (error) setError(error)
    else if (result) setReference(result)
  }

  return (
    <div
      className="fixed inset-0 z-[90] grid place-items-center bg-black/50 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-lift"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-lg font-bold text-ink-900">
              {reference ? 'Request received' : 'Request a booking'}
            </h2>
            <p className="text-sm text-ink-500">{subject.label}</p>
          </div>
          <button onClick={onClose} aria-label="Close" className="grid h-8 w-8 place-items-center rounded-full hover:bg-ink-900/5">
            <X size={18} />
          </button>
        </div>

        {reference ? (
          <div className="mt-6 flex flex-col items-center gap-3 py-4 text-center">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-emerald-500/10 text-emerald-600">
              <Check size={28} />
            </span>
            <p className="text-sm text-ink-600">
              Thanks, {form.name || 'traveller'} — your enquiry about <strong>{subject.label}</strong> is in.
            </p>
            <div className="flex items-center gap-2 rounded-xl bg-canvas px-4 py-2.5">
              <span className="text-xs text-ink-500">Reference</span>
              <code className="text-sm font-bold text-ink-900">{reference}</code>
              <button
                onClick={() => {
                  navigator.clipboard?.writeText(reference)
                  setCopied(true)
                }}
                aria-label="Copy reference"
                className="grid h-7 w-7 place-items-center rounded-full text-ink-400 hover:bg-ink-900/5"
              >
                {copied ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
              </button>
            </div>
            <p className="text-xs text-ink-500">
              This is an <strong>enquiry</strong>, not a confirmed booking — no payment was taken. A verified
              local operator will follow up by email.{' '}
              {user ? (
                <>You can track it under <strong>Your account</strong>.</>
              ) : (
                <>Keep this reference to follow up.</>
              )}
            </p>
            <button onClick={onClose} className="btn-primary mt-2">
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-5 space-y-3">
            <Field label="Your name">
              <input required maxLength={200} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="nb-input" />
            </Field>
            <Field label="Email">
              <input required type="email" maxLength={320} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="nb-input" />
            </Field>
            <Field label="Phone / WhatsApp (optional)">
              <input type="tel" maxLength={50} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="nb-input" />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Approx. start date">
                <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="nb-input" />
              </Field>
              <Field label="Travellers">
                <input type="number" min="1" max="50" value={form.people} onChange={(e) => setForm({ ...form, people: e.target.value })} className="nb-input" />
              </Field>
            </div>
            <Field label="Anything else? (optional)">
              <textarea rows={2} maxLength={4000} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="nb-input resize-none" />
            </Field>
            <label className="flex items-start gap-2.5 text-xs text-ink-600">
              <input
                type="checkbox"
                checked={form.consent}
                onChange={(e) => setForm({ ...form, consent: e.target.checked })}
                className="mt-0.5 h-4 w-4 shrink-0 accent-brand-500"
              />
              <span>
                I agree that my name and contact details can be shared with a verified local operator so they
                can respond to this enquiry.
              </span>
            </label>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
              {submitting ? 'Sending…' : 'Send request'}
            </button>
            <p className="text-center text-xs text-ink-400">
              No payment now — this sends an enquiry to a verified local operator.
            </p>
          </form>
        )}
      </div>
      <style>{`.nb-input{width:100%;border-radius:0.75rem;border:1px solid rgba(27,28,32,0.12);background:#f8f9fc;padding:0.6rem 0.8rem;font-size:0.875rem;outline:none}.nb-input:focus{border-color:${ACCENT};box-shadow:0 0 0 3px ${accentAlpha(0.18)}}`}</style>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold text-ink-600">{label}</span>
      {children}
    </label>
  )
}
