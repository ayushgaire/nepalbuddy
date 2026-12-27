// What the trek planner knows about each trek. `slug` is the destination it
// belongs to; `journey` is our route for it in data/starterTrips. Which permits
// a route needs comes from our destination records and NTB's TIMS route list.
// `check` marks a permit that only some itineraries need: it is shown, but the
// traveller decides whether it counts.

import type { PermitId } from './permitFees'

export type RegionId = 'everest' | 'annapurna' | 'langtang' | 'manaslu' | 'mustang' | 'west' | 'east'

export const REGIONS: { id: RegionId; name: string }[] = [
  { id: 'everest', name: 'Everest (Khumbu)' },
  { id: 'annapurna', name: 'Annapurna' },
  { id: 'langtang', name: 'Langtang and Helambu' },
  { id: 'manaslu', name: 'Manaslu and Tsum' },
  { id: 'mustang', name: 'Mustang' },
  { id: 'west', name: 'Dolpo and the far west' },
  { id: 'east', name: 'Makalu and Kanchenjunga' },
]

export type StripId = 'lukla' | 'jomsom' | 'rara' | 'juphal' | 'tumlingtar' | 'east'

export interface TrekPermit {
  id: PermitId
  check?: string
}

export interface TrekPlan {
  slug: string
  name?: string
  region: RegionId
  journey?: string
  /** True when the journey has one entry per night, so pacing can be read from it. */
  daily?: boolean
  permits: TrekPermit[]
  /** The mountain flight the route uses, if any. */
  strip?: StripId
  /** True when the flight is only one of the ways in or out. */
  flightOptional?: boolean
  /** Starting number of days for a restricted-area permit, read from our route. */
  restrictedDays?: number
  note?: string
}

const TIMS: TrekPermit = { id: 'tims' }
const KHUMBU: TrekPermit[] = [{ id: 'sagarmatha-np' }, { id: 'khumbu-local' }, TIMS]
const ANNAPURNA: TrekPermit[] = [{ id: 'acap' }, TIMS]
const LANGTANG: TrekPermit[] = [{ id: 'langtang-np' }, TIMS]

export const TREKS: TrekPlan[] = [
  { slug: 'everest-base-camp', region: 'everest', journey: 'everest-base-camp-trek', daily: true, strip: 'lukla', permits: KHUMBU },
  { slug: 'gokyo-lakes', region: 'everest', journey: 'gokyo-lakes-trek', daily: true, strip: 'lukla', permits: KHUMBU },
  {
    slug: 'everest-three-passes',
    region: 'everest',
    journey: 'everest-three-passes-trek',
    strip: 'lukla',
    permits: KHUMBU,
    note: 'NTB’s restricted-area table also lists Khumbu Pasang Lhamu ward 5. Ask your agency whether your route enters it.',
  },
  { slug: 'everest-base-camp-gokyo', region: 'everest', strip: 'lukla', permits: KHUMBU },
  { slug: 'annapurna-base-camp', region: 'annapurna', journey: 'annapurna-base-camp-trek', daily: true, permits: ANNAPURNA },
  {
    slug: 'annapurna-circuit',
    region: 'annapurna',
    journey: 'annapurna-circuit-trek',
    daily: true,
    strip: 'jomsom',
    flightOptional: true,
    permits: ANNAPURNA,
  },
  { slug: 'ghorepani-poon-hill', region: 'annapurna', journey: 'ghorepani-poon-hill-trek', daily: true, permits: ANNAPURNA },
  { slug: 'mardi-himal', region: 'annapurna', journey: 'mardi-himal-trek', daily: true, permits: ANNAPURNA },
  { slug: 'khopra-danda', region: 'annapurna', journey: 'khopra-danda-trek', daily: true, permits: ANNAPURNA },
  {
    slug: 'mohare-danda',
    region: 'annapurna',
    journey: 'mohare-danda-community-trek',
    daily: true,
    permits: [{ id: 'acap' }, { id: 'tims', check: 'NTB’s TIMS route list does not name Mohare Danda. Ask before you go.' }],
  },
  { slug: 'tilicho-lake', region: 'annapurna', journey: 'tilicho-lake-trek', permits: ANNAPURNA },
  {
    slug: 'nar-phu-valley',
    region: 'annapurna',
    journey: 'nar-phu-valley-trek',
    permits: [{ id: 'nar-phu-rap' }, ...ANNAPURNA],
    restrictedDays: 7,
  },
  {
    slug: 'dhaulagiri-circuit',
    region: 'annapurna',
    journey: 'dhaulagiri-circuit-trek',
    strip: 'jomsom',
    flightOptional: true,
    permits: [TIMS, { id: 'acap', check: 'Needed where the route comes down to Marpha and Jomsom, inside the Annapurna area.' }],
  },
  { slug: 'langtang-valley', region: 'langtang', journey: 'langtang-valley-trek', daily: true, permits: LANGTANG },
  {
    slug: 'gosaikunda',
    name: 'Gosaikunda and Helambu',
    region: 'langtang',
    journey: 'gosaikunda-helambu-trek',
    daily: true,
    permits: [...LANGTANG, { id: 'shivapuri-np', check: 'Only if you walk out through the park to Sundarijal.' }],
    note: 'The Department of Immigration lists part of Gosaikunda rural municipality (ward 1 and part of 2) as a restricted area. We can’t confirm from official sources whether this route enters it — ask your agency.',
  },
  {
    slug: 'manaslu-circuit',
    region: 'manaslu',
    journey: 'manaslu-circuit-trek',
    daily: true,
    permits: [{ id: 'manaslu-rap' }, { id: 'mcap' }, { id: 'acap' }, TIMS],
    restrictedDays: 8,
  },
  {
    slug: 'tsum-valley',
    region: 'manaslu',
    journey: 'tsum-valley-trek',
    daily: true,
    permits: [{ id: 'tsum-rap' }, { id: 'mcap' }, TIMS],
    restrictedDays: 7,
  },
  {
    slug: 'upper-mustang',
    region: 'mustang',
    journey: 'upper-mustang-trek',
    daily: true,
    strip: 'jomsom',
    permits: [{ id: 'mustang-rap' }, ...ANNAPURNA],
    restrictedDays: 7,
  },
  {
    slug: 'muktinath',
    name: 'Jomsom and Muktinath',
    region: 'mustang',
    journey: 'jomsom-muktinath-mustang',
    daily: true,
    strip: 'jomsom',
    permits: [{ id: 'acap' }],
  },
  {
    slug: 'shey-phoksundo-lake',
    region: 'west',
    journey: 'shey-phoksundo-lake-trek',
    daily: true,
    strip: 'juphal',
    permits: [
      { id: 'shey-phoksundo-np' },
      { id: 'lower-dolpo-rap', check: 'NTB lists a Lower Dolpo restricted area. Ask whether your route to the lake enters it.' },
      TIMS,
    ],
    restrictedDays: 5,
  },
  {
    slug: 'upper-dolpo',
    region: 'west',
    strip: 'juphal',
    permits: [
      { id: 'upper-dolpo-rap' },
      { id: 'shey-phoksundo-np', check: 'Needed if your route passes through Shey Phoksundo National Park.' },
      TIMS,
    ],
    restrictedDays: 10,
  },
  { slug: 'rara-lake', region: 'west', journey: 'rara-lake-trek', daily: true, strip: 'rara', permits: [{ id: 'rara-np' }] },
  { slug: 'khaptad', region: 'west', journey: 'khaptad-plateau', daily: true, permits: [{ id: 'khaptad-np' }] },
  {
    slug: 'makalu-base-camp',
    region: 'east',
    journey: 'makalu-base-camp-trek',
    strip: 'tumlingtar',
    permits: [
      {
        id: 'makalu-rap',
        check: 'NTB lists it for Bhotkhola rural municipality and ward 4 of Makalu rural municipality. We could not confirm whether this route enters them, so ask your agency.',
      },
      { id: 'makalu-barun-np' },
      TIMS,
    ],
  },
  {
    slug: 'kanchenjunga-base-camp-trek',
    region: 'east',
    journey: 'kanchenjunga-base-camp-trek',
    strip: 'east',
    permits: [{ id: 'kanchenjunga-rap' }, { id: 'kcap' }, TIMS],
    restrictedDays: 21,
  },
]

export const getTrekPlan = (slug: string | null | undefined) => TREKS.find((t) => t.slug === slug)

export const trekPlannerPath = (slug: string, section = '') =>
  `/trek-planner?trek=${slug}${section && `#${section}`}`
