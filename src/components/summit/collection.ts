import { journeys, type Journey } from '@/lib/journeys'
import { localImage, smallPhoto } from '@/lib/images'

export const designs = [
  { id: 'summit', name: 'Summit' },
  { id: 'postcards', name: 'Postcards' },
  { id: 'finder', name: 'Trip Finder' },
]

export const interests = {
  mountains: 'Trekking',
  heritage: 'Culture',
  lakes: 'Lakes',
  wildlife: 'Wildlife',
}

const highlights = [
  [
    'pokhara-slow',
    'Pokhara Retreat',
    '/summit/boats.webp',
    'Row across Phewa Lake, catch sunrise at Sarangkot and spend a quiet afternoon at Begnas.',
  ],
  [
    'kathmandu-weekend',
    'Kathmandu Soul',
    '/images/sm/swayambhunath.jpg',
    'Follow the prayer flags up to Swayambhu and explore the courtyards of Bhaktapur.',
  ],
  [
    'langtang-valley-trek',
    'Langtang Valley',
    '/images/sm/langtang-valley.jpg',
    'Climb through the forest to Kyanjin Gompa, a village tucked beneath the glaciers.',
  ],
  [
    'chitwan-three-days',
    'Chitwan Safari',
    '/images/sm/chitwan-national-park.jpg',
    'Look for rhinos along the river and watch for birds on the shores of Bishazari Tal.',
  ],
  [
    'rara-lake-trek',
    'Rara Lake',
    '/images/sm/rara-lake.jpg',
    'Walk between pine forests and secluded beaches on the edge of Nepal’s largest lake.',
  ],
  [
    'everest-base-camp-trek',
    'Everest Escape',
    '/images/sm/everest.jpg',
    'Cross suspension bridges and pass through Sherpa villages on the trail to Everest Base Camp.',
  ],
  [
    'annapurna-base-camp-trek',
    'Annapurna Trail',
    '/summit/trekker.webp',
    'Climb through bamboo groves and Gurung villages into the heart of the Annapurna range.',
  ],
]

export const featured = highlights.flatMap(([id, title, image, description]) => {
  const journey = journeys.find((j) => j.trip.id === id)
  return journey ? [{ ...journey, title, image, description }] : []
})

export const catalogue = [
  ...featured,
  ...journeys.filter((j) => !featured.some((f) => f.trip.id === j.trip.id)),
]
export function cover(journey: Journey) {
  const poster = featured.find((f) => journey.trip.id === f.trip.id)
  if (poster) return poster.image
  const photo = journey.trip.photo
  return localImage(photo) ? smallPhoto(photo) : journey.stops[0].dest.image
}
