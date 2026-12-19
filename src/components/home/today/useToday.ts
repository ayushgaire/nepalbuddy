import { useEffect, useRef, useState } from 'react'
import { fetchToday, type TodayForecast } from '@/lib/today'

// A refresh is a NepalBuddy cadence, not a claim the provider publishes new data
// every minute. We also refetch when the tab becomes active again.
const REFRESH_MS = 60_000
// After this long without a fresh fetch, label the forecast stale.
const STALE_MS = 10 * 60_000

export interface TodayState {
  forecast: TodayForecast | null
  loading: boolean
  error: boolean
  stale: boolean
}

/** Region-aware forecast polling. Keeps the last usable forecast on failure,
 *  ignores late responses for a region the visitor already left, and refetches
 *  on a 60s interval and when the tab regains focus. */
export function useToday(regionKey: string): TodayState {
  const [forecast, setForecast] = useState<TodayForecast | null>(null)
  const [error, setError] = useState(false)
  const [loading, setLoading] = useState(true)
  const regionRef = useRef(regionKey)
  regionRef.current = regionKey

  useEffect(() => {
    let alive = true
    const controller = new AbortController()
    // Show the new region as loading rather than the previous region's data.
    setForecast((prev) => (prev && prev.region === regionKey ? prev : null))
    setLoading(true)

    const run = async () => {
      try {
        const f = await fetchToday(regionKey, controller.signal)
        if (!alive || regionRef.current !== regionKey) return // dropped: region changed
        setForecast(f)
        setError(false)
      } catch (e) {
        if ((e as Error)?.name === 'AbortError') return
        if (alive && regionRef.current === regionKey) setError(true) // keep last forecast, mark stale
      } finally {
        if (alive && regionRef.current === regionKey) setLoading(false)
      }
    }

    run()
    const id = setInterval(run, REFRESH_MS)
    const onVisible = () => {
      if (document.visibilityState === 'visible') run()
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      alive = false
      controller.abort()
      clearInterval(id)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [regionKey])

  const current = forecast && forecast.region === regionKey ? forecast : null
  const stale = !!current && (error || Date.now() - current.fetchedAt > STALE_MS)
  return { forecast: current, loading, error, stale }
}
