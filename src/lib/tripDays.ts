// How a trip's stops sit on days. Pure functions: each returns a new list and
// leaves the one passed in alone.

import type { TripItem } from '@/lib/trips'
import { getDestination } from '@/data/destinations'
import { parseNights } from '@/lib/catalog'

export type Stop = Pick<TripItem, 'id' | 'kind' | 'slug' | 'day_index' | 'position'>

/** Stops on one day (null = not on a day yet), in order. */
export function stopsOn<T extends Stop>(items: readonly T[], day: number | null): T[] {
  return items.filter((i) => i.day_index === day).sort((a, b) => a.position - b.position)
}

/** Days that have a place to go: up to the last one with a stop. 0 when none do. */
export function dayCountOf(items: readonly Stop[]): number {
  return items.reduce((n, i) => (i.day_index === null ? n : Math.max(n, i.day_index + 1)), 0)
}

export function nextPosition(items: readonly Stop[], day: number | null): number {
  return items.reduce((n, i) => (i.day_index === day ? Math.max(n, i.position + 1) : n), 0)
}

export function moveToDay<T extends Stop>(items: readonly T[], id: string, day: number | null): T[] {
  const position = nextPosition(items.filter((i) => i.id !== id), day)
  return items.map((i) => (i.id === id && i.day_index !== day ? { ...i, day_index: day, position } : i))
}

/** Move a stop one place up or down within its day. */
export function reorder<T extends Stop>(items: readonly T[], id: string, step: -1 | 1): T[] {
  const target = items.find((i) => i.id === id)
  if (!target) return [...items]
  const group = stopsOn(items, target.day_index).map((i) => i.id)
  const from = group.indexOf(id)
  const to = from + step
  if (to < 0 || to >= group.length) return [...items]
  const order = group.map((other, i) => (i === from ? group[to] : i === to ? id : other))
  // Renumber the whole day, so two stops sharing a position still swap.
  return items.map((i) => {
    const position = order.indexOf(i.id)
    return position === -1 || position === i.position ? i : { ...i, position }
  })
}

/** Close the gap left by an empty day: every later stop moves one day earlier. */
export function removeDay<T extends Stop>(items: readonly T[], day: number): T[] {
  if (stopsOn(items, day).length) return [...items]
  return items.map((i) => (i.day_index !== null && i.day_index > day ? { ...i, day_index: i.day_index - 1 } : i))
}

/** The fewest days our destination record lists for a stop; 1 when it lists none. */
export function listedDays(stop: Pick<Stop, 'kind' | 'slug'>): number {
  if (stop.kind !== 'destination') return 1
  return Math.max(1, parseNights(getDestination(stop.slug)?.durationDays)?.min ?? 1)
}

/**
 * A starting point for the stops that have no day: each destination takes the
 * next free day (a longer route takes its listed minimum), and a stay or
 * activity joins the day of the destination listed before it.
 */
export function suggestDays<T extends Stop>(items: readonly T[]): T[] {
  let free = items.reduce(
    (n, i) => (i.day_index === null ? n : Math.max(n, i.day_index + listedDays(i))),
    0,
  )
  let current = free
  return stopsOn(items, null).reduce<T[]>(
    (acc, stop) => {
      if (stop.kind === 'destination') {
        current = free
        free += listedDays(stop)
      }
      return moveToDay(acc, stop.id, current)
    },
    [...items],
  )
}

/** The longer route still under way on a day, if an earlier stop covers it. */
export function routeCovering<T extends Stop>(items: readonly T[], day: number): T | undefined {
  return items.find(
    (i) => i.day_index !== null && i.day_index < day && i.day_index + listedDays(i) > day,
  )
}

/** Stops whose day or order differs: the rows that need writing. */
export function changedStops<T extends Stop>(before: readonly T[], after: readonly T[]): T[] {
  const old = new Map(before.map((i) => [i.id, i]))
  return after.filter((i) => {
    const was = old.get(i.id)
    return !!was && (was.day_index !== i.day_index || was.position !== i.position)
  })
}

/** A yyyy-mm-dd date plus some days, in the reader's own calendar. */
export function dateFrom(start: string | null, offset = 0): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(start ?? '')
  // new Date('2027-03-04') means midnight UTC, which is the day before in the Americas.
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]) + offset) : null
}

export function formatDay(date: Date): string {
  return date.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
}
