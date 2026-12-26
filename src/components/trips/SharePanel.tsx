import { useState } from 'react'
import { CalendarDays, Check, Copy, Loader2, Printer, Share2 } from 'lucide-react'
import { setTripShared, type Trip } from '@/lib/trips'
import { downloadText, fileName, tripCalendar } from '@/lib/tripExport'
import type { Stop } from '@/lib/tripDays'
import { button, card, field, heading, primaryButton } from './styles'

interface Props {
  trip: Trip
  stops: Stop[]
  onToken: (token: string | null) => void
}

export default function SharePanel({ trip, stops, onToken }: Props) {
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('')
  const link = trip.share_token ? `${window.location.origin}/trip/${trip.share_token}` : null
  const calendar = tripCalendar(trip, stops)

  async function toggle() {
    setBusy(true)
    setNote('')
    try {
      onToken(await setTripShared(trip.id, !trip.share_token))
      setNote(trip.share_token ? 'Sharing is off. The old link no longer works.' : 'Share link created.')
    } catch {
      setNote(trip.share_token ? 'Couldn’t stop sharing. The link still works.' : 'Couldn’t create a link. Try again.')
    } finally {
      setBusy(false)
    }
  }

  async function copy() {
    if (!link) return
    try {
      await navigator.clipboard.writeText(link)
      setNote('Link copied.')
    } catch {
      setNote('Couldn’t copy. Select the link and copy it yourself.')
    }
  }

  return (
    <section id="share" aria-labelledby="share-title" className={`${card} p-4 sm:p-5`}>
      <h2 id="share-title" className={heading}>Share and export</h2>

      <p className="mt-3 text-sm text-hub-muted">
        {link ? 'Anyone with this link can see, but not change,' : 'A read-only link shows'} your title, start date,
        traveller count, stops, days <strong className="text-hub-ink">and notes</strong>.
      </p>
      {link ? (
        <>
          <div className="mt-3 flex gap-2">
            <input readOnly value={link} aria-label="Share link" onFocus={(e) => e.target.select()} className={`${field} min-w-0 flex-1`} />
            <button type="button" className={button} onClick={copy} aria-label="Copy share link">
              {note === 'Link copied.' ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}
            </button>
          </div>
          <button type="button" className={`${button} mt-2`} onClick={toggle} disabled={busy}>Stop sharing</button>
        </>
      ) : (
        <button type="button" className={`${primaryButton} mt-3 w-full`} onClick={toggle} disabled={busy}>
          {busy ? <Loader2 size={16} className="animate-spin motion-reduce:animate-none" aria-hidden /> : <Share2 size={16} aria-hidden />}
          Create share link
        </button>
      )}
      <p role="status" className="mt-2 min-h-5 text-[13px] text-hub-ink">{note}</p>

      <div className="mt-2 space-y-2 border-t border-hub-line pt-4">
        <button type="button" className={`${button} w-full`} onClick={() => window.print()}>
          <Printer size={16} aria-hidden /> Print or save as PDF
        </button>
        <button
          type="button"
          className={`${button} w-full`}
          disabled={!calendar}
          aria-describedby="calendar-help"
          onClick={() => calendar && downloadText(fileName(trip.title, 'ics'), calendar, 'text/calendar;charset=utf-8')}
        >
          <CalendarDays size={16} aria-hidden /> Download calendar file
        </button>
        <p id="calendar-help" className="text-[13px] text-hub-muted">
          {calendar
            ? 'One all-day entry per stop that has a day (.ics). Both files are made on your device.'
            : 'The calendar file needs a start date and at least one stop on a day.'}
        </p>
      </div>
    </section>
  )
}
