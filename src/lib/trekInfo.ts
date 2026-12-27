// A trek plan joined with what the destination record and our route say about it.

import { getDestination } from '@/data/destinations'
import type { TrekPlan } from '@/data/trekPlanning'
import { parseNights } from '@/lib/catalog'
import { getJourney } from '@/lib/journeys'

export interface TrekInfo {
  name: string
  /** Trail days as our guide lists them, e.g. "12–14 days". */
  listedDays?: string
  /** The longer end of that range, to plan against. */
  maxDays?: number
  bestSeason?: string
}

export function trekInfo(plan: TrekPlan): TrekInfo {
  const dest = getDestination(plan.slug)
  const trip = getJourney(plan.journey)?.trip
  return {
    name: plan.name ?? dest?.shortName ?? dest?.name ?? plan.slug,
    listedDays: dest?.durationDays,
    maxDays: parseNights(dest?.durationDays)?.max ?? trip?.days.length,
    // The trek route's own note where the destination is only a stop on it.
    bestSeason: plan.name ? (trip?.bestSeason ?? dest?.bestSeason) : (dest?.bestSeason ?? trip?.bestSeason),
  }
}
