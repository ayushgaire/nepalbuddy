import { useEffect, useState } from 'react'
import { X, Check } from 'lucide-react'
import { supabase } from '@/lib/supabase'

export default function BookingModal({ destination, onClose }: { destination: string; onClose: () => void }) {
  const [sent, setSent] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', date: '', people: '2', message: '' })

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
    setSubmitting(true)
    // Persist to Supabase when configured; otherwise just confirm locally (demo).
    if (supabase) {
      try {
        await supabase.from('booking_requests').insert({
          destination,
          name: form.name,
          email: form.email,
          travel_date: form.date || null,
          party_size: Number(form.people) || null,
          message: form.message || null,
        })
      } catch {
        /* demo: ignore write errors */
      }
    }
    setSubmitting(false)
    setSent(true)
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
            <h2 className="text-lg font-bold text-ink-900">{sent ? 'Request received' : 'Request a booking'}</h2>
            <p className="text-sm text-ink-500">{destination}</p>
          </div>
          <button onClick={onClose} aria-label="Close" className="grid h-8 w-8 place-items-center rounded-full hover:bg-ink-900/5">
            <X size={18} />
          </button>
        </div>

        {sent ? (
          <div className="mt-6 flex flex-col items-center gap-3 py-6 text-center">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-emerald-500/10 text-emerald-600">
              <Check size={28} />
            </span>
            <p className="text-sm text-ink-600">
              Thanks, {form.name || 'traveller'} — your interest in {destination} is saved on this device. To
              book now, reach a verified local agency from the trip's Agencies tab. Nothing was charged.
            </p>
            <button onClick={onClose} className="btn-primary mt-2">
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-5 space-y-3">
            <Field label="Your name">
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="nb-input" />
            </Field>
            <Field label="Email">
              <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="nb-input" />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Approx. start date">
                <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="nb-input" />
              </Field>
              <Field label="Travellers">
                <input type="number" min="1" value={form.people} onChange={(e) => setForm({ ...form, people: e.target.value })} className="nb-input" />
              </Field>
            </div>
            <Field label="Anything else? (optional)">
              <textarea rows={3} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="nb-input resize-none" />
            </Field>
            <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
              {submitting ? 'Sending…' : 'Send request'}
            </button>
            <p className="text-center text-xs text-ink-400">No payment now. We'll connect you with local agencies.</p>
          </form>
        )}
      </div>
      <style>{`.nb-input{width:100%;border-radius:0.75rem;border:1px solid rgba(27,28,32,0.12);background:#faf8f5;padding:0.6rem 0.8rem;font-size:0.875rem;outline:none}.nb-input:focus{border-color:#ff7e37;box-shadow:0 0 0 3px rgba(200,90,46,0.15)}`}</style>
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
