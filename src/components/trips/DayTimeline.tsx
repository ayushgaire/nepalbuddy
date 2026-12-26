import type { ReactNode } from 'react'
import { dateFrom, formatDay, routeCovering, stopsOn, type Stop } from '@/lib/tripDays'
import { getDestination } from '@/data/destinations'
import { card } from './styles'

interface Props<T extends Stop> {
  stops: T[]
  dayCount: number
  startDate: string | null
  renderStop: (stop: T, index: number, group: T[]) => ReactNode
  /** Shown under a day with no stops (the workspace offers to remove it). */
  emptyDayAction?: (day: number) => ReactNode
}

interface Block {
  from: number
  to: number
  /** Set when no stop is on these days but a longer route is still under way. */
  covering?: Stop
}

/** One block per day, except that the days a long route runs over share one. */
function blocks(stops: Stop[], dayCount: number): Block[] {
  return Array.from({ length: dayCount }, (_, day) => day).reduce<Block[]>((list, day) => {
    const covering = stopsOn(stops, day).length ? undefined : routeCovering(stops, day)
    const last = list.at(-1)
    return covering && last?.covering?.id === covering.id
      ? [...list.slice(0, -1), { ...last, to: day }]
      : [...list, { from: day, to: day, covering }]
  }, [])
}

/** The trip as days down a line. Only days the traveller has actually set up. */
export default function DayTimeline<T extends Stop>({ stops, dayCount, startDate, renderStop, emptyDayAction }: Props<T>) {
  const list = blocks(stops, dayCount)
  return (
    <ol className="space-y-0">
      {list.map(({ from, to, covering }, index) => {
        const group = stopsOn(stops, from) as T[]
        const first = dateFrom(startDate, from)
        const last = to > from ? dateFrom(startDate, to) : null
        const route = covering && getDestination(covering.slug)
        const label = to > from ? `Days ${from + 1}–${to + 1}` : `Day ${from + 1}`
        return (
          <li key={from} className="relative pb-6 pl-10 last:pb-0 sm:pl-14">
            {index < list.length - 1 && (
              <span aria-hidden className="absolute bottom-0 left-[15px] top-8 w-0.5 bg-brand-200 sm:left-[19px] sm:top-10" />
            )}
            <span
              aria-hidden
              className="absolute left-0 top-0 grid h-8 w-8 place-items-center rounded-full bg-brand-500 text-sm font-bold text-white sm:h-10 sm:w-10"
            >
              {from + 1}
            </span>
            <h3 className="flex min-h-8 flex-wrap items-center gap-x-3 font-display text-xl font-medium text-hub-ink sm:min-h-10">
              {label}
              {first && (
                <span className="font-sans text-sm font-normal text-hub-muted">
                  {formatDay(first)}{last && ` to ${formatDay(last)}`}
                </span>
              )}
            </h3>
            {group.length ? (
              <ul className="mt-2 space-y-2">{group.map((stop, i) => renderStop(stop, i, group))}</ul>
            ) : (
              <div className={`${card} mt-2 border-dashed px-4 py-3 text-sm text-hub-muted`}>
                <p>
                  {route
                    ? `Still on ${route.shortName ?? route.name} (listed as ${route.durationDays}).`
                    : 'Nothing on this day yet.'}
                </p>
                {emptyDayAction?.(from)}
              </div>
            )}
          </li>
        )
      })}
    </ol>
  )
}
