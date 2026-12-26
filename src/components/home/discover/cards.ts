// The Discover grid's cards, built from the same records the detail pages use.
// Nothing here states a price, a rating or availability.

import { getDestination } from '@/data/destinations'
import { activities } from '@/data/activities'
import { hotels } from '@/data/hotels'
import { CURATED_EVENTS, FESTIVALS, eventAnchor, type Happening } from '@/data/events'
import { formatDay } from '@/lib/travelDesk'
import { localImage } from '@/lib/images'

export const DISCOVER_FILTERS = [
  { id: 'all', label: 'All', more: { to: '/explore', text: 'See every place' } },
  { id: 'nature', label: 'Nature', more: { to: '/explore?theme=nature', text: 'See all nature places' } },
  { id: 'culture', label: 'Culture', more: { to: '/explore?theme=culture', text: 'See all culture and heritage' } },
  { id: 'food', label: 'Food', more: { to: '/culture#food', text: 'Read the food guide' } },
  { id: 'events', label: 'Events', more: { to: '/events', text: 'See the events calendar' } },
  { id: 'stays', label: 'Stays', more: { to: '/hotels', text: 'See all stays' } },
  { id: 'experiences', label: 'Experiences', more: { to: '/activities', text: 'See all experiences' } },
] as const

export type DiscoverFilter = (typeof DISCOVER_FILTERS)[number]['id']

export const asDiscoverFilter = (v: string | null): DiscoverFilter =>
  DISCOVER_FILTERS.find((f) => f.id === v)?.id ?? 'all'

export interface DiscoverCardData {
  key: string
  pill: string
  title: string
  place: string
  text: string
  image: string
  /** Shown on the photo when it isn't of the thing itself. */
  imageNote?: string
  href: string
  footnote: string
  /** Destinations can be saved to My trip. */
  saveSlug?: string
  /** Events can be added to a calendar. */
  event?: Happening
}

function destinationCard(slug: string, pill: string): DiscoverCardData[] {
  const d = getDestination(slug)
  if (!d) return []
  return [
    {
      key: slug,
      pill,
      title: d.shortName ?? d.name,
      place: d.region,
      text: d.summary,
      image: localImage(slug) ?? d.image,
      href: `/destinations/${slug}`,
      footnote: d.category,
      saveSlug: slug,
    },
  ]
}

const foodGuide: DiscoverCardData = {
  key: 'taste-nepal',
  pill: 'Food',
  title: 'Taste Nepal',
  place: 'Across Nepal',
  text: 'Dal bhat, momo, Newari feasts and the other dishes to look for, with where they come from.',
  image: '/images/act-nepali-food.jpg',
  href: '/culture#food',
  footnote: 'Guide',
}

/** `areaSlug` stands in a photo of the town when the listing has none. */
function activityCard(slug: string, pill: string, areaSlug?: string): DiscoverCardData[] {
  const a = activities.find((x) => x.slug === slug)
  if (!a) return []
  return [
    {
      key: slug,
      pill,
      title: a.name,
      place: a.location,
      text: `${a.description} Run by ${a.operator}.`,
      image: (areaSlug && localImage(areaSlug)) || a.image,
      imageNote: areaSlug ? 'Area photo' : 'Illustrative photo',
      href: `/activities#${slug}`,
      footnote: 'Request availability',
    },
  ]
}

function stayCard(slug: string): DiscoverCardData[] {
  const h = hotels.find((x) => x.slug === slug)
  if (!h) return []
  return [
    {
      key: slug,
      pill: 'Stays',
      title: h.name,
      place: h.location,
      text: h.description,
      image: h.image,
      imageNote: h.imageIsArea ? 'Area photo' : undefined,
      href: `/hotels#${slug}`,
      footnote: 'Availability unconfirmed',
    },
  ]
}

/** Events from today on, soonest first. */
function upcoming(today: string, list: Happening[], limit: number): DiscoverCardData[] {
  return list
    .filter((e) => e.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, limit)
    .map((e) => ({
      key: eventAnchor(e),
      pill: 'Events',
      title: e.name,
      place: e.where,
      text: e.blurb,
      image: e.image,
      imageNote: e.imageNote,
      href: `/events#${eventAnchor(e)}`,
      footnote: `${formatDay(e.date)}${'tentative' in e && e.tentative ? ', to be confirmed' : ''}`,
      event: e,
    }))
}

export function discoverCards(filter: DiscoverFilter, today: string): DiscoverCardData[] {
  switch (filter) {
    case 'nature':
      return ['phewa-lake', 'chitwan-national-park', 'rara-lake', 'sarangkot'].flatMap((s) => destinationCard(s, 'Nature'))
    case 'culture':
      return ['bhaktapur-durbar-square', 'patan-durbar-square', 'lumbini', 'swayambhunath'].flatMap((s) => destinationCard(s, 'Culture'))
    case 'food':
      return [
        foodGuide,
        ...activityCard('community-homestay-panauti', 'Food'),
        ...activityCard('ilam-tea-trail-walks', 'Food', 'ilam'),
        ...activityCard('gorkha-nepali-cooking-lesson', 'Food', 'gorkha'),
      ]
    case 'events':
      return upcoming(today, [...FESTIVALS, ...CURATED_EVENTS], 4)
    case 'stays':
      return ['hotel-middle-path', 'kathmandu-guest-house', 'tiger-mountain-pokhara-lodge', 'barahi-jungle-lodge'].flatMap(stayCard)
    case 'experiences':
      return ['sunrise-paragliding', 'grg-adventure-kayaking', 'tiger-tops', 'manakamana-cable-car'].flatMap((s) => activityCard(s, 'Experiences'))
    default:
      return [
        ...destinationCard('phewa-lake', 'Nature'),
        ...destinationCard('bhaktapur-durbar-square', 'Culture'),
        foodGuide,
        ...upcoming(today, FESTIVALS, 1),
      ]
  }
}
