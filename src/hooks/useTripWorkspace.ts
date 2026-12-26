// Loads one trip and saves changes to it. The screen changes at once; writes
// run one after another, and if one fails the screen goes back to what the
// database holds and says so.

import { useCallback, useEffect, useRef, useState } from 'react'
import {
  addTripItem, getTrip, listTripItems, removeTripItem, updateTrip, updateTripItem,
  type Trip, type TripItem,
} from '@/lib/trips'
import type { ItemKind } from '@/lib/catalog'
import { changedStops, nextPosition } from '@/lib/tripDays'

export type TripPatch = Partial<Pick<Trip, 'title' | 'start_date' | 'party_size' | 'notes'>>

export function useTripWorkspace(tripId: string, userId: string) {
  const [trip, setTrip] = useState<Trip | null>(null)
  const [items, setItems] = useState<TripItem[]>([])
  const [status, setStatus] = useState<'loading' | 'ready' | 'notfound' | 'failed'>('loading')
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(0)
  const [attempt, setAttempt] = useState(0)

  const shown = useRef<TripItem[]>([])
  const saved = useRef<TripItem[]>([])
  const tripRef = useRef<Trip | null>(null)
  const savedTrip = useRef<Trip | null>(null)
  const queue = useRef(Promise.resolve())
  const metaQueue = useRef(Promise.resolve())
  const generation = useRef(0)

  const show = useCallback((next: TripItem[]) => {
    shown.current = next
    setItems(next)
  }, [])

  const showTrip = useCallback((next: Trip) => {
    tripRef.current = next
    setTrip(next)
  }, [])

  useEffect(() => {
    let cancelled = false
    setStatus('loading')
    ;(async () => {
      try {
        const found = await getTrip(tripId, userId)
        const rows = found ? await listTripItems(tripId) : []
        if (cancelled) return
        if (!found) return setStatus('notfound')
        savedTrip.current = found
        showTrip(found)
        saved.current = rows
        show(rows)
        setStatus('ready')
      } catch {
        if (!cancelled) setStatus('failed')
      }
    })()
    return () => {
      cancelled = true
    }
  }, [tripId, userId, attempt, show, showTrip])

  const enqueue = useCallback(
    (write: () => Promise<void>, failure: string) => {
      const made = generation.current
      setPending((n) => n + 1)
      setError(null)
      queue.current = queue.current.then(async () => {
        // A write queued before a failure was worked out from a screen that no longer holds.
        if (made !== generation.current) return
        try {
          await write()
        } catch {
          try {
            saved.current = await listTripItems(tripId)
            setError(`${failure} The list below shows what is saved.`)
          } catch {
            setError(`${failure} Check your connection and reload to see what is saved.`)
          }
          show(saved.current)
          generation.current += 1
        }
      }).finally(() => setPending((n) => n - 1))
    },
    [tripId, show],
  )

  /** Apply a change of days or order. */
  const arrange = useCallback(
    (change: (current: TripItem[]) => TripItem[]) => {
      const before = shown.current
      const after = change(before)
      const changed = changedStops(before, after)
      if (!changed.length) return
      show(after)
      enqueue(async () => {
        for (const stop of changed) {
          await updateTripItem(tripId, stop.id, { day_index: stop.day_index, position: stop.position })
          saved.current = saved.current.map((i) => (i.id === stop.id ? stop : i))
        }
      }, 'That change wasn’t saved.')
    },
    [tripId, show, enqueue],
  )

  const add = useCallback(
    (item: { kind: ItemKind; slug: string }) => {
      enqueue(async () => {
        if (shown.current.some((i) => i.kind === item.kind && i.slug === item.slug)) return
        const row = await addTripItem(tripId, {
          kind: item.kind,
          slug: item.slug,
          day_index: null,
          position: nextPosition(shown.current, null),
        })
        saved.current = [...saved.current, row]
        show([...shown.current, row])
      }, 'That place wasn’t added.')
    },
    [tripId, show, enqueue],
  )

  const remove = useCallback(
    (id: string) => {
      show(shown.current.filter((i) => i.id !== id))
      enqueue(async () => {
        await removeTripItem(tripId, id)
        saved.current = saved.current.filter((i) => i.id !== id)
      }, 'That stop wasn’t removed.')
    },
    [tripId, show, enqueue],
  )

  const patch = useCallback(
    (change: TripPatch) => {
      const before = tripRef.current
      if (!before) return
      const keys = Object.keys(change) as (keyof TripPatch)[]
      if (keys.every((k) => before[k] === change[k])) return
      showTrip({ ...before, ...change })
      setPending((n) => n + 1)
      setError(null)
      metaQueue.current = metaQueue.current.then(async () => {
        try {
          savedTrip.current = await updateTrip(tripId, change)
        } catch {
          const current = tripRef.current
          const stored = savedTrip.current
          if (current && stored) {
            // Leave alone any field the traveller has changed again since.
            const undo = Object.fromEntries(
              keys.filter((k) => current[k] === change[k]).map((k) => [k, stored[k]]),
            ) as TripPatch
            showTrip({ ...current, ...undo })
          }
          setError('Your trip details weren’t saved, so they have been put back.')
        }
      }).finally(() => setPending((n) => n - 1))
    },
    [tripId, showTrip],
  )

  const setShareToken = useCallback(
    (token: string | null) => {
      if (savedTrip.current) savedTrip.current = { ...savedTrip.current, share_token: token }
      if (tripRef.current) showTrip({ ...tripRef.current, share_token: token })
    },
    [showTrip],
  )

  const retry = useCallback(() => setAttempt((n) => n + 1), [])

  return {
    trip, items, status, error, saving: pending > 0,
    arrange, add, remove, patch, setShareToken, retry,
  }
}
