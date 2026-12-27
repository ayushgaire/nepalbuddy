import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, CircleHelp, Plus, RotateCcw, Trash2 } from 'lucide-react'
import { SOURCES } from '@/data/planningSources'
import type { TrekPlan } from '@/data/trekPlanning'
import {
  MAX_ALTITUDE_M, checkNights, journeyNights, parseAltitude, type CheckedNight, type Night,
} from '@/lib/altitudePacing'
import { HubSection, card, textLink } from '@/components/destination/ui'
import { button, iconButton, field } from '@/components/trips/styles'
import { cn } from '@/lib/utils'
import { SafetyNotice, Sources } from './shared'

interface Row {
  id: string
  place: string
  value: string
}

const toRow = (n: Night): Row => ({ id: n.id, place: n.place, value: n.alt === null ? '' : String(n.alt) })

/** Remounted (keyed) when the trek changes, so edits never carry across routes. */
export default function AltitudePacing({ plan }: { plan: TrekPlan }) {
  const original = useMemo(() => (plan.daily ? journeyNights(plan.journey) : []), [plan])
  const [rows, setRows] = useState<Row[]>(() => original.map(toRow))
  const added = useRef(0)

  const checked = checkNights(
    rows.map((r) => {
      const alt = parseAltitude(r.value)
      const listed = original.find((n) => n.id === r.id)
      return { id: r.id, place: r.place, alt, source: listed?.alt === alt ? listed?.source : undefined }
    }),
  )
  const over = checked.filter((n) => n.level === 'over').length
  const unknown = checked.filter((n) => n.level === 'unknown').length
  const edited = JSON.stringify(rows) !== JSON.stringify(original.map(toRow))

  const change = (id: string, patch: Partial<Row>) => setRows((all) => all.map((r) => (r.id === id ? { ...r, ...patch } : r)))
  const addNight = () => {
    added.current += 1
    setRows((all) => [...all, { id: `added-${added.current}`, place: '', value: '' }])
  }

  return (
    <HubSection
      id="altitude"
      eyebrow="Altitude pacing"
      title="How fast do your nights climb?"
      intro="Sleeping altitude is what counts. Change any night to match your own itinerary."
    >
      <SafetyNotice>
        <strong>General information, not medical advice.</strong> Altitude illness risk differs from person to person, and
        a schedule with no warnings can still make you ill. Talk to a doctor before you go and travel with a licensed
        guide. Never go higher to sleep while you have symptoms; descend if they get worse.
      </SafetyNotice>

      {!plan.daily && (
        <p className={`${card} mt-4 border-dashed p-4 text-sm text-hub-ink`}>
          {plan.journey ? 'Our outline for this trek lists stages, not every night' : 'We have no night-by-night route for this trek'}
          , so we will not guess. Add your own nights to check them.
        </p>
      )}

      <p role="status" className="mt-5 font-display text-xl text-hub-ink">
        {rows.length === 0
          ? 'No nights to check yet.'
          : `${over} night${over === 1 ? '' : 's'} above the guideline${unknown ? `, ${unknown} we cannot check` : ''}.`}
      </p>

      {rows.length > 0 && (
        <ol className={`${card} mt-3 divide-y divide-hub-line`}>
          {checked.map((night, i) => (
            <NightRow
              key={night.id}
              night={night}
              number={i + 1}
              value={rows[i].value}
              editablePlace={night.id.startsWith('added-')}
              onPlace={(place) => change(night.id, { place })}
              onValue={(value) => change(night.id, { value })}
              onRemove={() => setRows((all) => all.filter((r) => r.id !== night.id))}
            />
          ))}
        </ol>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className={button} onClick={addNight}>
          <Plus size={16} aria-hidden /> Add a night
        </button>
        {edited && (
          <button type="button" className={button} onClick={() => setRows(original.map(toRow))}>
            <RotateCcw size={16} aria-hidden /> Reset to our route
          </button>
        )}
      </div>

      <div className={`${card} mt-5 p-4 text-sm leading-relaxed text-hub-ink`}>
        <p className="font-bold">The guidance these checks use</p>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>Above 3,000 m, sleep no more than 500 m higher than the night before (CDC).</li>
          <li>Allow an extra night for every 1,000 m of sleeping altitude gained (CDC).</li>
          <li>Avoid going from low altitude to sleeping above 2,750 m in one day (CDC, citing the Wilderness Medical Society).</li>
          <li>Nepal Tourism Board is stricter: 300 to 500 m a day above 2,500 m, with a rest day every 1,000 m.</li>
          <li>CDC notes that Nepal trekking itineraries, Everest base camp in particular, push many people’s ability to acclimatize.</li>
        </ul>
        <p className="mt-2 text-hub-muted">
          Village heights are approximate and come from our route notes unless a source is shown. An extra night can fix a
          flagged day: ask your guide where to take it.
        </p>
        <Link to="/permits#altitude" className={textLink}>Altitude sickness signs and emergency numbers</Link>
      </div>
      <Sources list={[SOURCES.cdc, SOURCES.ntbSafety, ...original.flatMap((n) => (n.source ? [n.source] : []))]} />
    </HubSection>
  )
}

const TAG = {
  over: { label: 'Above guideline', className: 'border-red-600 bg-red-50 text-red-900', icon: AlertTriangle },
  watch: { label: 'Watch', className: 'border-brand-500 bg-brand-50 text-brand-700', icon: AlertTriangle },
  unknown: { label: 'Cannot check', className: 'border-hub-line bg-hub-soft text-hub-ink', icon: CircleHelp },
  ok: null,
} as const

function NightRow({
  night,
  number,
  value,
  editablePlace,
  onPlace,
  onValue,
  onRemove,
}: {
  night: CheckedNight
  number: number
  value: string
  editablePlace: boolean
  onPlace: (value: string) => void
  onValue: (value: string) => void
  onRemove: () => void
}) {
  const tag = TAG[night.level]
  const name = night.place ? `night ${number}, ${night.place}` : `night ${number}`
  const invalid = value.trim() !== '' && night.alt === null
  return (
    <li className="p-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <span className="w-16 text-sm font-bold text-hub-forest">Night {number}</span>
        {editablePlace ? (
          <input
            className={cn(field, 'w-full max-w-56 flex-1 sm:w-auto')}
            value={night.place}
            onChange={(e) => onPlace(e.target.value)}
            placeholder="Where you sleep"
            aria-label={`Place for night ${number}`}
          />
        ) : (
          <span className="min-w-0 flex-1 basis-40 font-semibold text-hub-ink">{night.place}</span>
        )}
        <div className="flex items-center gap-2">
          <input
            className={cn(field, 'w-28', invalid && 'border-red-600')}
            type="number"
            inputMode="numeric"
            min={0}
            max={MAX_ALTITUDE_M}
            value={value}
            onChange={(e) => onValue(e.target.value)}
            aria-label={`Sleeping altitude in metres, ${name}`}
            aria-invalid={invalid || undefined}
          />
          <span className="text-sm text-hub-muted">m</span>
          <span className="w-[4.5rem] shrink-0 whitespace-nowrap text-right text-sm tabular-nums text-hub-ink">
            {night.gain === null ? '' : `${night.gain > 0 ? '+' : ''}${night.gain.toLocaleString('en-US')} m`}
          </span>
          <button type="button" className={iconButton} onClick={onRemove} aria-label={`Remove ${name}`}>
            <Trash2 size={16} aria-hidden />
          </button>
        </div>
      </div>
      {invalid && <p className="mt-1 text-sm font-semibold text-red-700">Enter a height between 0 and {MAX_ALTITUDE_M.toLocaleString('en-US')} m.</p>}
      {tag && !invalid && (
        <div className="mt-2 flex flex-wrap items-start gap-2 text-sm text-hub-ink">
          <span className={cn('inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold', tag.className)}>
            <tag.icon size={13} aria-hidden /> {tag.label}
          </span>
          <span className="min-w-0 flex-1 basis-60">{night.notes.join(' ')}</span>
        </div>
      )}
    </li>
  )
}
