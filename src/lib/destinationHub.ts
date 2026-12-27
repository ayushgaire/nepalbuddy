// What a destination hub can truthfully say about one place, drawn from the
// same records the rest of the site uses. Nothing here invents a fee, a route
// or an event: when the data has nothing, these return empty lists and the page
// says so.

import { permits } from '@/data/permits'
import { CURATED_EVENTS, FESTIVALS, type Happening } from '@/data/events'
import { SOURCES } from '@/data/planningSources'
import { HUBS, HUB_ROUTES, type HubId, type HubRoute } from '@/data/routes'
import { placeFor } from '@/lib/placeFor'
import { DESK_PLACES, type DeskPlace } from '@/lib/travelDesk'
import type { Destination, Permit } from '@/data/types'

export const isTrek = (dest: Destination) => dest.category === 'Treks'

export const hasRouteSection = (dest: Destination) =>
  dest.category === 'Treks' || dest.category === 'Day Hikes' || (dest.route?.length ?? 0) > 0

export interface HubSectionLink {
  /** Element id, and the value of ?tab= that opens the page at that section. */
  id: string
  label: string
}

export function hubSections(dest: Destination): HubSectionLink[] {
  return [
    { id: 'overview', label: 'Overview' },
    ...(hasRouteSection(dest) ? [{ id: 'route', label: 'Route' }] : []),
    { id: 'weather', label: 'Weather & map' },
    { id: 'stay-do', label: 'Stay & do' },
    ...(isTrek(dest) ? [{ id: 'agencies', label: 'Agencies' }] : []),
    { id: 'permits', label: 'Permits & costs' },
    { id: 'good-to-know', label: 'Good to know' },
  ]
}

export const deskPlaceFor = (dest: Destination): DeskPlace | undefined =>
  DESK_PLACES.find((p) => p.guide === dest.slug)

// ─────────────────────────── Permits ───────────────────────────

const NTB = 'https://ntb.gov.np/en/plan-your-trip/before-you-come'
const NTB_PARK_FEES = { label: 'Nepal Tourism Board: park entry fees', url: `${NTB}/park-entry-fees` }
const DOI_RESTRICTED = { label: SOURCES.restricted.name, url: SOURCES.restricted.url }

export const PERMIT_LINKS: Record<string, { label: string; url: string }> = {
  tims: {
    label: 'Nepal Tourism Board: TIMS card',
    url: 'https://ntb.gov.np/plan-your-trip/before-you-come/tims-card',
  },
  acap: NTB_PARK_FEES,
  'sagarmatha-np': NTB_PARK_FEES,
  'langtang-np': NTB_PARK_FEES,
  'chitwan-np': NTB_PARK_FEES,
  'manaslu-rap': DOI_RESTRICTED,
  'upper-mustang-rap': DOI_RESTRICTED,
  'dolpo-rap': DOI_RESTRICTED,
  'kanchenjunga-rap': DOI_RESTRICTED,
  'nar-phu-rap': DOI_RESTRICTED,
  visa: { label: 'Department of Immigration', url: 'https://immigration.gov.np/eta-visa-nepal' },
}

/* Permits a place doesn't carry itself but a visitor there is likely to need. */
const RELATED_PERMITS: Record<string, { slugs: string[]; heading: string }> = {
  pokhara: { slugs: ['acap', 'tims'], heading: 'If you trek into the Annapurna region from here' },
  'chitwan-national-park': { slugs: ['chitwan-np'], heading: 'For safaris inside the park' },
}

export function relatedPermits(dest: Destination): { heading: string; list: Permit[] } | undefined {
  const rule = RELATED_PERMITS[dest.slug]
  if (!rule) return undefined
  return { heading: rule.heading, list: permits.filter((p) => rule.slugs.includes(p.slug)) }
}

export const visaPermit = permits.find((p) => p.slug === 'visa')

// ─────────────────────────── Getting there ───────────────────────────

const ROUTE_HUB: Record<string, HubId> = {
  pokhara: 'pokhara',
  'chitwan-national-park': 'chitwan',
  lumbini: 'lumbini',
  ilam: 'ilam',
  'rara-lake': 'rara',
  'bardia-national-park': 'bardia',
  'everest-base-camp': 'lukla',
  'everest-base-camp-gokyo': 'lukla',
  'everest-three-passes': 'lukla',
  'gokyo-lakes': 'lukla',
  'island-peak': 'lukla',
  'mera-peak': 'lukla',
  'lobuche-east': 'lukla',
  muktinath: 'jomsom',
  marpha: 'jomsom',
  kagbeni: 'jomsom',
  'upper-mustang': 'jomsom',
  'upper-dolpo': 'juphal',
  'shey-phoksundo-lake': 'juphal',
  'makalu-base-camp': 'tumlingtar',
  'janaki-mandir': 'janakpur',
  'koshi-tappu': 'koshi',
  shuklaphanta: 'shuklaphanta',
}

export const hubFor = (dest: Destination): HubId | undefined => ROUTE_HUB[dest.slug]

export const hubName = (id: HubId) => HUBS.find((h) => h.id === id)?.name ?? id

/** Route notes touching this place's hub, the ones from Kathmandu first. */
export function routesFor(dest: Destination): HubRoute[] {
  const hub = hubFor(dest)
  if (!hub) return []
  const rank = (r: HubRoute) => (r.a === 'kathmandu' || r.b === 'kathmandu' ? 0 : 1)
  return HUB_ROUTES.filter((r) => r.a === hub || r.b === hub).sort((x, y) => rank(x) - rank(y))
}

// ─────────────────────────── Events ───────────────────────────

export interface HubEvent {
  event: Happening
  /** True when the listing names this place; false for nationwide festivals. */
  local: boolean
}

const namesPlace = (event: Happening, slug: string) =>
  [
    event.where,
    'venue' in event ? event.venue : event.gatheringPlace,
  ].some((text) => text !== undefined && placeFor(text)?.slug === slug)

/**
 * Upcoming events for a place, soonest first: the ones that name it, then
 * nationwide festivals. A nationwide festival's gathering place may be in
 * another town, so it is never presented as happening here.
 */
export function eventsFor(dest: Destination, today: string, limit = 3): HubEvent[] {
  const upcoming: HubEvent[] = [...FESTIVALS, ...CURATED_EVENTS]
    .filter((e) => e.date >= today)
    .map((event) => ({ event, local: namesPlace(event, dest.slug) }))
    .filter((e) => e.local || e.event.where === 'Across Nepal')
    .sort((a, b) => a.event.date.localeCompare(b.event.date))
  const local = upcoming.filter((e) => e.local).slice(0, limit)
  const national = upcoming.filter((e) => !e.local).slice(0, limit - local.length)
  return [...local, ...national].sort((a, b) => a.event.date.localeCompare(b.event.date))
}
