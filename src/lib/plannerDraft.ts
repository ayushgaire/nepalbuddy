import { getDestination } from '@/data/destinations'
import { getStarterTrip } from '@/data/starterTrips'

export const MAX_PLAN_DAYS = 60
const PREFIX = 'nb:plan:v1:'
const SEASONS = ['Flexible', 'Spring', 'Autumn', 'Winter', 'Monsoon'] as const
export { SEASONS }

export interface PlanDraft {
  days: string[][]
  people: number
  season: typeof SEASONS[number]
}

export function readPlanKey() {
  try {
    const value = localStorage.getItem(PREFIX + 'active')
    return getStarterTrip(value)?.id ?? 'custom'
  } catch {
    return 'custom'
  }
}

export function loadDraft(key: string, saved: string[]): PlanDraft {
  const starter = getStarterTrip(key)
  const savedStops = [...new Set(saved)].filter(getDestination).slice(0, MAX_PLAN_DAYS)
  const fallback: PlanDraft = {
    days: starter?.days.map((day) => [...day.stops]) ?? (savedStops.length ? savedStops.map((slug) => [slug]) : [[]]),
    people: 2,
    season: 'Flexible',
  }
  try {
    const stored = JSON.parse(localStorage.getItem(PREFIX + key) ?? 'null')
    if (!stored || !Array.isArray(stored.days) || !stored.days.length) return fallback

    const seen = new Set<string>()
    const days = stored.days.slice(0, MAX_PLAN_DAYS).map((day: unknown) => {
      if (!Array.isArray(day)) return []
      return day.filter((slug: unknown) => {
        if (typeof slug !== 'string' || !getDestination(slug) || seen.has(slug)) return false
        seen.add(slug)
        return true
      }) as string[]
    })
    return {
      days,
      people: Number.isInteger(stored.people) && stored.people >= 1 && stored.people <= 99 ? stored.people : 2,
      season: SEASONS.includes(stored.season) ? stored.season : 'Flexible',
    }
  } catch {
    return fallback
  }
}

export function saveDraft(key: string, draft: PlanDraft) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(draft))
    localStorage.setItem(PREFIX + 'active', key)
    return true
  } catch {
    return false
  }
}

export function addStop(draft: PlanDraft, slug: string, day: number): PlanDraft {
  if (!getDestination(slug) || draft.days.some((stops) => stops.includes(slug)) || !draft.days[day]) return draft
  return { ...draft, days: draft.days.map((stops, index) => index === day ? [...stops, slug] : stops) }
}

export function appendStop(draft: PlanDraft, slug: string): PlanDraft {
  const last = draft.days.length - 1
  if (!draft.days[last].length || draft.days.length >= MAX_PLAN_DAYS || draft.days.some((day) => day.includes(slug))) {
    return addStop(draft, slug, last)
  }
  return addStop({ ...draft, days: [...draft.days, []] }, slug, last + 1)
}
