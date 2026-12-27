import { destinations } from '@/data/destinations'
import { journeys } from '@/lib/journeys'

/**
 * Single source of truth for the SEO metadata of the fixed (non-detail) content
 * routes. Both the page's own <Seo /> and the build-time prerender
 * (scripts/gen-prerender.mjs) read from here, so a route's title/description can
 * never drift between what the SPA sets at runtime and what crawlers and social
 * scrapers get in the static HTML. Detail pages (destinations, journeys) derive
 * their metadata from their own data and are handled directly in the prerender.
 */

export interface RouteMeta {
  title: string
  description: string
  type?: 'website' | 'article'
}

export const ROUTE_META = {
  '/explore': {
    title: 'Places in Nepal',
    description: `${destinations.length} places across Nepal: treks, day hikes, temples, lakes, wildlife parks and old towns, each on the map.`,
  },
  '/journeys': {
    title: 'Journeys across Nepal',
    description: `${journeys.length} ready-made Nepal routes, each laid out day by day on a map with every stop, how you travel and where to stay.`,
  },
  '/agencies': {
    title: 'Trekking agencies in Nepal',
    description:
      'Licensed trekking operators by route and specialty, each linked to its official booking page and record.',
  },
  '/hotels': {
    title: 'Where to stay in Nepal',
    description:
      'Heritage palaces, boutique houses, mountain lodges and wildlife camps across Nepal, with official booking and enquiry links.',
  },
  '/activities': {
    title: 'Things to do in Nepal',
    description:
      'Paragliding, rafting, jungle safaris, scenic flights, cooking classes and more — booked direct with each operator.',
  },
  '/experiences': {
    title: 'Book experiences with verified Nepal operators',
    description:
      'Treks, tours and activities run by licensed Nepali operators, with the real dates and prices they publish. Request direct — no payment taken on NepalBuddy.',
  },
  '/culture': {
    title: 'Culture & customs in Nepal',
    description:
      'Travel Nepal respectfully: etiquette essentials, the festivals happening during your trip, dishes to seek out, and authentic community experiences.',
  },
  '/permits': {
    title: 'Permits & safety',
    description: 'Trekking permits and fees, altitude sickness signs and emergency numbers for Nepal.',
  },
  '/arrival': {
    title: 'First day in Nepal',
    description:
      'What to sort when you land at Tribhuvan airport in Kathmandu: visa, SIM, cash, taxi and staying safe, each with a source.',
  },
  '/prices': {
    title: 'What things cost',
    description:
      'Published fares and entry fees in Nepalese rupees. Check the source for current prices, discounts and availability.',
  },
  '/travel-smart': {
    title: 'Travel smart in Nepal — avoid scams',
    description:
      'The common tourist scams in Nepal and how to dodge them, fair taxi rates, and the golden rules for not overpaying.',
  },
  '/getting-around': {
    title: 'Getting around Nepal: flights and buses',
    description:
      'How to get between Kathmandu, Pokhara, Chitwan, Lumbini, Lukla and more: flight and bus times, and where to book each one directly.',
  },
  '/when-to-go': {
    title: 'When to go to Nepal, month by month',
    description:
      "Pick a month to see Nepal's season, the routes at their best and the festivals on the calendar.",
  },
  '/events': {
    title: 'What’s on in Nepal',
    description:
      'Festivals and live music across Nepal, month by month, each with its source and a one-tap add to your calendar.',
  },
  '/conditions': {
    title: 'Nepal now — weather, forex & alerts',
    description: 'Live weather, exchange rates, recent earthquakes and travel alerts for Nepal.',
  },
  '/trek-planner': {
    title: 'Nepal trek planner: permits, altitude and cash',
    description:
      'Add up published permit fees, check how fast your sleeping altitude climbs, keep spare flight days and work out trail cash for one Nepal trek.',
  },
  '/readiness': {
    title: 'Trip readiness checklist',
    description:
      'Pick your trek or destination and get a tailored pre-departure checklist for Nepal — permits, the guide rule, altitude, insurance, best season, money and packing.',
  },
  '/about': {
    title: 'About NepalBuddy',
    description:
      'NepalBuddy is an independent travel guide for Nepal — helping travellers discover, prepare for and experience the country. Not a booking platform: no commissions, no paid rankings.',
  },
  '/privacy': {
    title: 'Privacy & booking terms',
    description: 'How NepalBuddy handles your data and how booking enquiries work.',
  },
  '/terms': {
    title: 'Terms of Use',
    description:
      'The terms for using NepalBuddy — an independent travel guide for Nepal. Discovery and guidance only; not a booking platform.',
  },
  '/accessibility': {
    title: 'Accessibility',
    description:
      "NepalBuddy's accessibility commitment — we aim to meet WCAG 2.2 AA so the guide works for everyone.",
  },
  '/data-sources': {
    title: 'Data & source information',
    description:
      'How NepalBuddy sources, verifies and dates its information — official sources where possible, indicative prices, and clear labelling of what is live versus checked on a date.',
  },
} satisfies Record<string, RouteMeta>

export type StaticRoutePath = keyof typeof ROUTE_META

