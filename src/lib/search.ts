// Marketplace search — one place that resolves the hero search box into real
// catalog matches and real result routes. Everything here is derived from the
// existing content in src/data (destinations, hotels, activities); no invented
// places, prices or inventory. Categories without searchable inventory yet
// (Tickets, Transport) are declared as proposed and rendered disabled.

import { destinations } from '@/data/destinations'
import { hotels } from '@/data/hotels'
import { activities } from '@/data/activities'

export type SearchCategory = 'All' | 'Treks' | 'Stays' | 'Experiences' | 'Tickets' | 'Transport'

export interface CategoryDef {
  key: SearchCategory
  label: string
  /** False = proposed category, shown but not selectable until inventory exists. */
  enabled: boolean
}

/** The chips in the hero search panel. Order matches the design. */
export const SEARCH_CATEGORIES: CategoryDef[] = [
  { key: 'All', label: 'All', enabled: true },
  { key: 'Treks', label: 'Treks', enabled: true },
  { key: 'Stays', label: 'Stays', enabled: true },
  { key: 'Experiences', label: 'Experiences', enabled: true },
  { key: 'Tickets', label: 'Tickets', enabled: false },
  { key: 'Transport', label: 'Transport', enabled: false },
]

export function isEnabledCategory(key: SearchCategory): boolean {
  return SEARCH_CATEGORIES.find((c) => c.key === key)?.enabled ?? false
}

export function placeholderFor(category: SearchCategory): string {
  switch (category) {
    case 'Treks':
      return 'Search treks — name, region, difficulty…'
    case 'Stays':
      return 'Search stays — hotels, lodges, a place…'
    case 'Experiences':
      return 'Search experiences — activity or place…'
    default:
      return 'Search places, treks, stays and more'
  }
}

/* ─────────────────────────── Quick shortcuts ───────────────────────────
   Shown when the field is empty. Each resolves to a real result route (or the
   geolocation flow), so there are no dead chips. */

export interface Shortcut {
  label: string
  kind: 'nearby' | 'query'
  category?: SearchCategory
  query?: string
}

export const QUICK_SHORTCUTS: Shortcut[] = [
  { label: 'Search nearby', kind: 'nearby' },
  { label: 'Stays in Pokhara', kind: 'query', category: 'Stays', query: 'Pokhara' },
  { label: 'Experiences in Kathmandu', kind: 'query', category: 'Experiences', query: 'Kathmandu' },
  { label: 'Chitwan wildlife', kind: 'query', category: 'All', query: 'Chitwan' },
  { label: 'Everest treks', kind: 'query', category: 'Treks', query: 'Everest' },
]

/* ─────────────────────────── Result routes ───────────────────────────
   Keep the query and category in the URL so results pages can restore state and
   the browser Back button returns to the same search. An empty query opens the
   category's browse view. */

export function buildResultsHref(query: string, category: SearchCategory): string {
  const q = query.trim()
  const enc = encodeURIComponent(q)
  switch (category) {
    case 'Treks':
      return q ? `/explore?cat=Treks&q=${enc}` : '/explore?cat=Treks'
    case 'Stays':
      return q ? `/hotels?q=${enc}` : '/hotels'
    case 'Experiences':
      return q ? `/activities?q=${enc}` : '/activities'
    case 'All':
    default:
      return q ? `/explore?q=${enc}` : '/explore'
  }
}

/** Human label for the "See all … matching" row. */
export function resultsLabel(category: SearchCategory): string {
  switch (category) {
    case 'Treks':
      return 'treks'
    case 'Stays':
      return 'stays'
    case 'Experiences':
      return 'experiences'
    default:
      return 'results'
  }
}

/* ─────────────────────────── Suggestions ───────────────────────────
   While typing, match real catalog items scoped to the selected category. A
   specific item (a place/trek guide, a stay, an activity) opens its own page; a
   trailing "See all … matching" row opens the filtered results list. */

export type SuggestionKind = 'detail' | 'results'

export interface Suggestion {
  id: string
  label: string
  sub: string
  /** Short type label shown on the row, e.g. "Trek", "Stay", "Activity". */
  type: string
  href: string
  kind: SuggestionKind
}

function matches(hay: string, q: string): boolean {
  return hay.toLowerCase().includes(q)
}

export function searchSuggestions(
  query: string,
  category: SearchCategory,
  limit = 6,
): Suggestion[] {
  const q = query.trim().toLowerCase()
  if (!q) return []

  const out: Suggestion[] = []

  const wantDestinations = category === 'All' || category === 'Treks'
  const wantStays = category === 'All' || category === 'Stays'
  const wantExperiences = category === 'All' || category === 'Experiences'

  if (wantDestinations) {
    const pool =
      category === 'Treks' ? destinations.filter((d) => d.category === 'Treks') : destinations
    for (const d of pool) {
      if (matches(`${d.name} ${d.shortName ?? ''} ${d.region} ${d.category}`, q)) {
        out.push({
          id: `dest-${d.slug}`,
          label: d.shortName ?? d.name,
          sub: d.region,
          type: d.category === 'Treks' ? 'Trek' : d.category,
          href: `/destinations/${d.slug}`,
          kind: 'detail',
        })
      }
    }
  }

  if (wantStays) {
    for (const h of hotels) {
      if (matches(`${h.name} ${h.location} ${h.category}`, q)) {
        out.push({
          id: `stay-${h.slug}`,
          label: h.name,
          sub: h.location,
          type: 'Stay',
          href: `/hotels#${h.slug}`,
          kind: 'detail',
        })
      }
    }
  }

  if (wantExperiences) {
    for (const a of activities) {
      if (matches(`${a.name} ${a.operator} ${a.location}`, q)) {
        out.push({
          id: `act-${a.slug}`,
          label: a.name,
          sub: `${a.operator} · ${a.location}`,
          type: 'Activity',
          href: `/activities#${a.slug}`,
          kind: 'detail',
        })
      }
    }
  }

  const trimmed = out.slice(0, limit)

  // Trailing row → the filtered results list for this query + category.
  trimmed.push({
    id: 'see-all',
    label: `See all ${resultsLabel(category)} matching “${query.trim()}”`,
    sub: '',
    type: '',
    href: buildResultsHref(query, category),
    kind: 'results',
  })

  return trimmed
}
