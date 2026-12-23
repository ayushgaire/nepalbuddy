import { useState } from 'react'
import { CalendarPlus, Printer, Share2, Check } from 'lucide-react'
import type { Journey } from '@/lib/journeys'
import { familyText, journeyIcs } from '@/lib/journeyTools'
import { downloadIcs } from '@/lib/eventCalendar'

const todayIso = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kathmandu' }).format(new Date())

/* Three small tools beside "Make it my trip": put every day in your calendar,
   print it, or send the plan home with the emergency numbers. */
export default function JourneyTools({ journey }: { journey: Journey }) {
  const [start, setStart] = useState('')
  const [picking, setPicking] = useState(false)
  const [sent, setSent] = useState(false)
  const url = `https://www.nepalbuddy.com/journeys/${journey.trip.id}`

  const addToCalendar = () => {
    if (!start) return
    downloadIcs(journeyIcs(journey, start, url), `${journey.trip.id}-${start}.ics`)
    setPicking(false)
  }

  // Print every day in full: open the folded "How you get there" lines first.
  const printAll = () => {
    document.querySelectorAll('details').forEach((d) => { d.open = true })
    window.print()
  }

  // One Share for the page: it sends the day-by-day plan, the link and the
  // emergency numbers, so a separate "send to family" isn't needed.
  const sendHome = async () => {
    const text = familyText(journey, start || null, url)
    try {
      if (navigator.share) {
        await navigator.share({ title: `My Nepal plan: ${journey.trip.title}`, text })
        return
      }
      await navigator.clipboard.writeText(text)
      setSent(true)
      setTimeout(() => setSent(false), 2500)
    } catch {
      /* closed the share sheet */
    }
  }

  return (
    <>
      <button type="button" onClick={() => setPicking((v) => !v)} aria-expanded={picking} className="btn-ghost">
        <CalendarPlus size={16} /> Add to calendar
      </button>
      <button type="button" onClick={sendHome} className="btn-ghost" aria-live="polite">
        {sent ? <Check size={16} /> : <Share2 size={16} />} {sent ? 'Plan copied' : 'Share'}
      </button>
      <button type="button" onClick={printAll} className="btn-ghost hidden sm:inline-flex">
        <Printer size={16} /> Print
      </button>
      {picking && (
        <div className="flex w-full flex-wrap items-center gap-2 rounded-token-xl border border-line bg-surface p-3">
          <label className="flex items-center gap-2 text-[13px] font-semibold text-ink-900">
            Day 1 is
            <input
              type="date"
              min={todayIso()}
              value={start}
              onChange={(e) => setStart(e.target.value)}
              className="min-h-10 rounded-lg border border-line bg-paper px-3 text-[14px] outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
            />
          </label>
          <button type="button" onClick={addToCalendar} disabled={!start} className="btn-primary disabled:opacity-50">
            Download {journey.days} days
          </button>
        </div>
      )}
    </>
  )
}
