import { useCallback, useEffect, useRef, useState } from 'react'

export interface AsyncState<T> {
  data: T | null
  loading: boolean
  error: boolean
  /** Epoch ms of the last successful fetch, or null until one succeeds. */
  fetchedAt: number | null
  reload: () => void
}

/**
 * Runs an async fetcher on mount, exposes {data, loading, error, reload}, and
 * optionally refreshes on an interval. Never invents data — on failure, error
 * is true and data stays null so the UI can show the source link instead.
 */
export function useAsync<T>(fetcher: () => Promise<T>, refreshMs = 0): AsyncState<T> {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [fetchedAt, setFetchedAt] = useState<number | null>(null)
  const fetcherRef = useRef(fetcher)
  fetcherRef.current = fetcher

  const run = useCallback(async () => {
    setLoading(true)
    setError(false)
    try {
      const d = await fetcherRef.current()
      setData(d)
      setFetchedAt(Date.now())
    } catch {
      setError(true)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let alive = true
    const tick = async () => {
      setLoading(true)
      setError(false)
      try {
        const d = await fetcherRef.current()
        if (alive) {
          setData(d)
          setFetchedAt(Date.now())
        }
      } catch {
        if (alive) setError(true)
      } finally {
        if (alive) setLoading(false)
      }
    }
    tick()
    if (refreshMs > 0) {
      const id = setInterval(tick, refreshMs)
      return () => {
        alive = false
        clearInterval(id)
      }
    }
    return () => {
      alive = false
    }
  }, [refreshMs])

  return { data, loading, error, fetchedAt, reload: run }
}
