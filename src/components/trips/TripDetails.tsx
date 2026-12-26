import { useEffect, useState } from 'react'
import type { Trip } from '@/lib/trips'
import type { TripPatch } from '@/hooks/useTripWorkspace'
import { card, field, heading } from './styles'

/** Text fields save when you leave them; they reset if a save is rolled back. */
function useDraft(value: string) {
  const [draft, setDraft] = useState(value)
  useEffect(() => setDraft(value), [value])
  return [draft, setDraft] as const
}

export function TitleField({ title, onSave }: { title: string; onSave: (title: string) => void }) {
  const [draft, setDraft] = useDraft(title)
  return (
    <input
      value={draft}
      maxLength={120}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={() => {
        const next = draft.trim() || 'My Nepal trip'
        setDraft(next)
        onSave(next)
      }}
      onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
      aria-label="Trip title"
      className="min-h-11 w-full min-w-0 rounded-lg border border-transparent bg-transparent font-display text-[30px] font-medium leading-tight tracking-[-0.015em] text-hub-ink hover:border-hub-line focus:border-hub-forest focus:bg-white sm:text-[42px]"
    />
  )
}

export default function TripDetails({ trip, onSave }: { trip: Trip; onSave: (change: TripPatch) => void }) {
  const [date, setDate] = useDraft(trip.start_date ?? '')
  const [party, setParty] = useDraft(String(trip.party_size))
  const [notes, setNotes] = useDraft(trip.notes ?? '')

  function saveParty() {
    const size = Math.min(50, Math.max(1, Math.round(Number(party)) || 1))
    setParty(String(size))
    onSave({ party_size: size })
  }

  return (
    <section aria-labelledby="details-title" className={`${card} p-4 sm:p-5`}>
      <h2 id="details-title" className={heading}>Trip details</h2>
      <div className="mt-4 space-y-4 text-sm font-bold text-hub-ink">
        <label className="block">
          Start date (optional)
          <input
            type="date"
            className={`${field} mt-1 font-normal`}
            value={date}
            onChange={(e) => {
              const value = e.target.value
              setDate(value)
              // While a year is being typed the field passes through 0002, 0020…
              if (!value || value >= '2000') onSave({ start_date: value || null })
            }}
          />
        </label>
        <label className="block">
          Travellers
          <input
            type="number"
            min={1}
            max={50}
            className={`${field} mt-1 font-normal`}
            value={party}
            onChange={(e) => setParty(e.target.value)}
            onBlur={saveParty}
            onKeyDown={(e) => e.key === 'Enter' && saveParty()}
          />
        </label>
        <label className="block">
          Notes
          <textarea
            rows={4}
            maxLength={4000}
            className={`${field} mt-1 py-2 font-normal`}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            onBlur={() => onSave({ notes: notes.trim() || null })}
            placeholder="Who is coming, must-dos, things to arrange"
          />
        </label>
      </div>
    </section>
  )
}
