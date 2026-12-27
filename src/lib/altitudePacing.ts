// Checks a list of sleeping altitudes against published ascent guidance:
// CDC Yellow Book (above 3,000 m, no more than 500 m higher per night; an extra
// night for every 1,000 m gained; do not go straight above 2,750 m on the first
// day) and Nepal Tourism Board (the daily limit already applies above 2,500 m).
// General guidance, not a prediction about any person.

import { SLEEP_ALTITUDES } from '@/data/sleepAltitudes'
import type { PlanningSource } from '@/data/planningSources'
import { getJourney } from '@/lib/journeys'

export const HIGH_M = 3000
export const NTB_HIGH_M = 2500
export const MAX_GAIN_M = 500
export const REST_EVERY_M = 1000
export const FIRST_NIGHT_M = 2750
export const MAX_ALTITUDE_M = 8849

export interface Night {
  id: string
  place: string
  /** Sleeping altitude in metres, or null when we do not know it. */
  alt: number | null
  source?: PlanningSource
}

export type NightLevel = 'over' | 'watch' | 'unknown' | 'ok'

export interface CheckedNight extends Night {
  level: NightLevel
  /** Change from the last night with a known altitude. */
  gain: number | null
  /** How many nights that change is spread over. */
  span: number
  notes: string[]
}

const m = (n: number) => `${n.toLocaleString('en-US')} m`

export function journeyNights(journeyId: string | undefined): Night[] {
  return (getJourney(journeyId)?.trip.days ?? []).flatMap((day, i) => {
    if (!day.base) return []
    const known = SLEEP_ALTITUDES[day.base]
    return [{ id: `${i}`, place: day.base, alt: known?.m ?? null, source: known?.source }]
  })
}

/** A usable altitude, or null for blank or impossible input. */
export function parseAltitude(value: string): number | null {
  const n = Number(value)
  return value.trim() && Number.isFinite(n) && n >= 0 && n <= MAX_ALTITUDE_M ? Math.round(n) : null
}

export function checkNights(nights: readonly Night[]): CheckedNight[] {
  let previous: { index: number; alt: number } | null = null
  /** Sleeping height gained above 3,000 m since the last night without a gain. */
  let climbed = 0

  return nights.map((night, index) => {
    const unchecked = { ...night, gain: null, span: 1 }
    if (night.alt === null) {
      return { ...unchecked, level: 'unknown', notes: ['Altitude not on file. Add it to check this night.'] }
    }
    const alt = night.alt
    const from: { index: number; alt: number } | null = previous
    previous = { index, alt }

    if (!from) {
      if (index === 0 && alt > FIRST_NIGHT_M) {
        return { ...unchecked, level: 'over', notes: [`First night above ${m(FIRST_NIGHT_M)}. CDC advises against reaching this in one day from low altitude.`] }
      }
      if (index > 0 && alt > HIGH_M) {
        return { ...unchecked, level: 'unknown', notes: ['No earlier altitude to compare with.'] }
      }
      return { ...unchecked, level: 'ok', notes: [] }
    }

    const gain = alt - from.alt
    const span = index - from.index
    const result = { ...night, gain, span }
    if (gain <= 0) {
      climbed = 0
      return { ...result, level: 'ok', notes: [] }
    }

    climbed += Math.max(0, alt - Math.max(from.alt, HIGH_M))
    const notes: string[] = []
    let level: NightLevel = 'ok'

    if (alt > HIGH_M && gain > MAX_GAIN_M * span) {
      level = 'over'
      notes.push(
        span === 1
          ? `Sleeps ${m(gain)} higher than the night before. Above ${m(HIGH_M)} the guideline is at most ${m(MAX_GAIN_M)}.`
          : `${m(gain)} higher over ${span} nights, so at least one of them gains more than ${m(MAX_GAIN_M)}.`,
      )
    } else if (alt > NTB_HIGH_M && gain > MAX_GAIN_M * span) {
      level = 'watch'
      notes.push(`Sleeps ${m(gain)} higher. NTB’s guidance already applies above ${m(NTB_HIGH_M)}.`)
    } else if (span > 1) {
      level = 'unknown'
      notes.push('A night in between has no altitude, so the daily gain cannot be checked.')
    }

    if (climbed > REST_EVERY_M) {
      climbed = 0
      level = 'over'
      notes.push(`More than ${m(REST_EVERY_M)} gained above ${m(HIGH_M)} without an extra night. Consider one around here.`)
    }
    return { ...result, level, notes }
  })
}
