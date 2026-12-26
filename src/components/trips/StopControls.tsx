import { ChevronDown, ChevronUp, Trash2 } from 'lucide-react'
import { field, iconButton } from './styles'

interface Props {
  name: string
  day: number | null
  dayCount: number
  first: boolean
  last: boolean
  onStep: (step: -1 | 1) => void
  onDay: (day: number | null) => void
  onRemove: () => void
}

/** data-act marks each control so focus can follow a stop when it moves. */
export default function StopControls({ name, day, dayCount, first, last, onStep, onDay, onRemove }: Props) {
  return (
    <div className="mt-3 flex items-center gap-1.5">
      <button type="button" data-act="up" className={iconButton} disabled={first} onClick={() => onStep(-1)} aria-label={`Move ${name} up`}>
        <ChevronUp size={18} aria-hidden />
      </button>
      <button type="button" data-act="down" className={iconButton} disabled={last} onClick={() => onStep(1)} aria-label={`Move ${name} down`}>
        <ChevronDown size={18} aria-hidden />
      </button>
      <select
        data-act="day"
        className={`${field} min-w-0 flex-1 sm:max-w-44`}
        value={day ?? 'none'}
        onChange={(e) => onDay(e.target.value === 'none' ? null : Number(e.target.value))}
        aria-label={`Day for ${name}`}
      >
        <option value="none">No day yet</option>
        {Array.from({ length: dayCount }, (_, d) => (
          <option key={d} value={d}>Day {d + 1}</option>
        ))}
        <option value={dayCount}>New day {dayCount + 1}</option>
      </select>
      <button type="button" data-act="remove" className={`${iconButton} ml-auto`} onClick={onRemove} aria-label={`Remove ${name} from this trip`}>
        <Trash2 size={17} aria-hidden />
      </button>
    </div>
  )
}
