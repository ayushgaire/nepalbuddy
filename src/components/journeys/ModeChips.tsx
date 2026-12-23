import { Bus, CableCar, Car, Footprints, Plane, Sailboat, Truck } from 'lucide-react'
import { MODE_LABEL, type LegMode } from '@/lib/journeys'

export const MODE_ICON: Record<LegMode, typeof Plane> = {
  flight: Plane, bus: Bus, jeep: Truck, drive: Car, walk: Footprints, boat: Sailboat, cable: CableCar,
}

export default function ModeChips({ modes, tone = 'light' }: { modes: LegMode[]; tone?: 'light' | 'dark' }) {
  if (!modes.length) return null
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label="How you travel">
      {modes.map((m) => {
        const Icon = MODE_ICON[m]
        return (
          <li
            key={m}
            className={
              tone === 'dark'
                ? 'inline-flex items-center gap-1 rounded-full bg-white/12 px-2.5 py-1 text-[12px] font-semibold text-white ring-1 ring-white/20 backdrop-blur'
                : 'inline-flex items-center gap-1 rounded-full bg-canvas px-2.5 py-1 text-[12px] font-semibold text-ink-700 ring-1 ring-line'
            }
          >
            <Icon size={13} aria-hidden /> {MODE_LABEL[m]}
          </li>
        )
      })}
    </ul>
  )
}

