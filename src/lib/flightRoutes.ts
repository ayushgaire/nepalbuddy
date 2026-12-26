// Flight routes a traveller keeps in My trip before they have a ticket. They
// live in this browser only: nothing is sent to an airline or to our backend,
// and every screen that shows one says it is not booked.

import { useSyncExternalStore } from 'react'

export interface FlightRoute {
  id: string
  /** data/routes HUBS ids */
  from: string
  to: string
  depart: string
  /** Empty for one way. */
  ret: string
  passengers: number
}

const KEY = 'nepalbuddy:flight-routes'
const MAX_ROUTES = 12
const EMPTY: FlightRoute[] = []

function isRoute(r: unknown): r is FlightRoute {
  if (!r || typeof r !== 'object') return false
  const x = r as Record<string, unknown>
  return (
    ['id', 'from', 'to', 'depart', 'ret'].every((k) => typeof x[k] === 'string') &&
    Number.isInteger(x.passengers)
  )
}

function parse(raw: string | null): FlightRoute[] {
  try {
    const list: unknown = JSON.parse(raw ?? '[]')
    return Array.isArray(list) ? list.filter(isRoute).slice(0, MAX_ROUTES) : EMPTY
  } catch {
    return EMPTY
  }
}

function readRaw(): string | null {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null
  }
}

/* useSyncExternalStore needs the same array back until storage changes. */
let cache: { raw: string | null; routes: FlightRoute[] } = { raw: null, routes: EMPTY }
function snapshot(): FlightRoute[] {
  const raw = readRaw()
  if (raw !== cache.raw) cache = { raw, routes: parse(raw) }
  return cache.routes
}

const listeners = new Set<() => void>()
function subscribe(onChange: () => void) {
  listeners.add(onChange)
  window.addEventListener('storage', onChange)
  return () => {
    listeners.delete(onChange)
    window.removeEventListener('storage', onChange)
  }
}

function write(routes: FlightRoute[]): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(routes))
  } catch {
    return false
  }
  listeners.forEach((l) => l())
  return true
}

export const sameRoute = (a: Omit<FlightRoute, 'id'>, b: Omit<FlightRoute, 'id'>) =>
  a.from === b.from && a.to === b.to && a.depart === b.depart && a.ret === b.ret && a.passengers === b.passengers

/** False when the browser refused to store it, or the list is full. */
export function addFlightRoute(route: Omit<FlightRoute, 'id'>): boolean {
  const routes = snapshot()
  if (routes.some((r) => sameRoute(r, route))) return true
  if (routes.length >= MAX_ROUTES) return false
  return write([...routes, { ...route, id: `${Date.now().toString(36)}-${routes.length}` }])
}

export function removeFlightRoute(id: string): boolean {
  return write(snapshot().filter((r) => r.id !== id))
}

export function useFlightRoutes(): FlightRoute[] {
  return useSyncExternalStore(subscribe, snapshot, () => EMPTY)
}
