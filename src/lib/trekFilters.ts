import type { Destination, Difficulty } from '@/data/types'

/**
 * Shared trek-discovery filters. The home "Find your trek" section and the
 * Explore page apply the *same* predicates so the "View all N treks" count on
 * the home preview always equals the number of results Explore shows for the
 * carried-over filters.
 */

export type DurKey = 'any' | 'weekend' | 'week' | 'long'
export type DiffKey = 'any' | 'Easy' | 'Moderate' | 'Challenging' | 'Difficult'
export type RegionKey = 'any' | 'Everest' | 'Annapurna' | 'Langtang' | 'Manaslu' | 'Other'

export const DUR_OPTIONS: { key: DurKey; label: string }[] = [
  { key: 'any', label: 'Any length' },
  { key: 'weekend', label: '1–3 days' },
  { key: 'week', label: '4–9 days' },
  { key: 'long', label: '10+ days' },
]
export const DIFF_OPTIONS: { key: DiffKey; label: string }[] = [
  { key: 'any', label: 'Any' },
  { key: 'Easy', label: 'Easy' },
  { key: 'Moderate', label: 'Moderate' },
  { key: 'Challenging', label: 'Challenging' },
  { key: 'Difficult', label: 'Hard' },
]
export const REGION_OPTIONS: { key: RegionKey; label: string }[] = [
  { key: 'any', label: 'All Nepal' },
  { key: 'Everest', label: 'Everest' },
  { key: 'Annapurna', label: 'Annapurna' },
  { key: 'Langtang', label: 'Langtang' },
  { key: 'Manaslu', label: 'Manaslu' },
  { key: 'Other', label: 'Off the beaten path' },
]

const KNOWN_REGIONS = ['everest', 'khumbu', 'annapurna', 'langtang', 'manaslu']

export function inDuration(d: Destination, dur: DurKey): boolean {
  return dur === 'any' || d.durationBucket === dur
}

export function inRegion(d: Destination, r: RegionKey): boolean {
  if (r === 'any') return true
  const reg = d.region.toLowerCase()
  if (r === 'Other') return !KNOWN_REGIONS.some((k) => reg.includes(k))
  if (r === 'Everest') return reg.includes('everest') || reg.includes('khumbu')
  return reg.includes(r.toLowerCase())
}

export function inDifficulty(d: Destination, f: DiffKey): boolean {
  if (f === 'any') return true
  // The "Hard" chip intentionally covers both Difficult and Extreme routes.
  if (f === 'Difficult') return d.difficulty === 'Difficult' || d.difficulty === 'Extreme'
  return d.difficulty === (f as Difficulty)
}

const DUR_KEYS: DurKey[] = ['any', 'weekend', 'week', 'long']
const DIFF_KEYS: DiffKey[] = ['any', 'Easy', 'Moderate', 'Challenging', 'Difficult']
const REGION_KEYS: RegionKey[] = ['any', 'Everest', 'Annapurna', 'Langtang', 'Manaslu', 'Other']

export const asDurKey = (v: string | null): DurKey | null =>
  v && DUR_KEYS.includes(v as DurKey) ? (v as DurKey) : null
export const asDiffKey = (v: string | null): DiffKey | null =>
  v && DIFF_KEYS.includes(v as DiffKey) ? (v as DiffKey) : null
export const asRegionKey = (v: string | null): RegionKey | null =>
  v && REGION_KEYS.includes(v as RegionKey) ? (v as RegionKey) : null

const label = <T extends string>(opts: { key: T; label: string }[], key: T): string =>
  opts.find((o) => o.key === key)?.label ?? key

export const durLabel = (k: DurKey) => label(DUR_OPTIONS, k)
export const diffLabel = (k: DiffKey) => label(DIFF_OPTIONS, k)
export const regionLabel = (k: RegionKey) => label(REGION_OPTIONS, k)

/** Build the Explore deep-link that carries the current trek filters over. */
export function trekExploreHref(dur: DurKey, diff: DiffKey, region: RegionKey): string {
  const p = new URLSearchParams({ cat: 'Treks' })
  if (dur !== 'any') p.set('dur', dur)
  if (diff !== 'any') p.set('diff', diff)
  if (region !== 'any') p.set('region', region)
  return `/explore?${p.toString()}`
}
