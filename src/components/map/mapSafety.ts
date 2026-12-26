import { useMemo, useRef, useState } from 'react'
import type L from 'leaflet'

/** True only for a real, finite latitude/longitude pair. */
export function hasCoords<T extends { lat?: number; lng?: number }>(
  place: T | undefined,
): place is T & { lat: number; lng: number } {
  return Number.isFinite(place?.lat) && Number.isFinite(place?.lng)
}

/**
 * Run a camera move (flyTo, fitBounds, setView) only once the map has a size.
 *
 * Leaflet divides by the container size while animating: on a 0×0 map (for
 * example one inside a `display: none` column) flyTo throws "Invalid LatLng
 * object: (NaN, NaN)". Runs `move` now if the map is visible, otherwise when it
 * first becomes visible. Returns a function that cancels the pending move.
 */
export function whenSized(map: L.Map, move: () => void): () => void {
  const el = map.getContainer()
  let observer: ResizeObserver | undefined
  const cancel = () => {
    observer?.disconnect()
    map.off('unload', cancel)
  }
  const run = () => {
    if (!el.clientWidth || !el.clientHeight) return false
    map.invalidateSize()
    move()
    return true
  }

  if (run()) return cancel
  observer = new ResizeObserver(() => {
    if (run()) cancel()
  })
  observer.observe(el)
  map.on('unload', cancel)
  return cancel
}

/**
 * Tracks whether a tile layer is failing to load. Tile errors never throw, so
 * without this a blocked or unreachable tile server just leaves a blank map.
 * `failed` is true only while no tile has loaded at all.
 */
export function useTileStatus() {
  const [failed, setFailed] = useState(false)
  const loaded = useRef(false)
  const handlers = useMemo(
    () => ({
      tileload: () => {
        loaded.current = true
        setFailed(false)
      },
      tileerror: () => {
        if (!loaded.current) setFailed(true)
      },
    }),
    [],
  )
  return { failed, handlers }
}
