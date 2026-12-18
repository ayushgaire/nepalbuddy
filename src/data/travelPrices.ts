export const PRICE_CHECKED_ISO = '2026-12-17'
export const landHimalayan = 'https://landhimalayan.com/kathmandu-to-pokhara-tourist-bus/'
const heritage = 'https://ntb.gov.np/en/plan-your-trip/before-you-come/heritage-site-entry-fees'
const parks = 'https://ntb.gov.np/en/plan-your-trip/before-you-come/park-entry-fees'

export const travelerCategories = [
  { id: 'foreign', label: 'Other foreign visitors' },
  { id: 'saarc', label: 'SAARC visitors' },
  { id: 'chinese', label: 'Chinese visitors' },
  { id: 'nepali', label: 'Nepali visitors' },
] as const

export type TravelerCategory = typeof travelerCategories[number]['id']

export const admissionPrices = [
  { slug: 'swayambhunath', name: 'Swayambhunath', source: heritage, foreign: 200, saarc: 50, chinese: 200, nepali: 0 },
  { slug: 'bhaktapur-durbar-square', name: 'Bhaktapur Durbar Square', source: heritage, foreign: 1800, saarc: 500, chinese: 500, nepali: 0 },
  { slug: 'boudhanath-stupa', name: 'Boudhanath Stupa', source: heritage, foreign: 400, saarc: 100, chinese: 400, nepali: 0 },
  { slug: 'chitwan-national-park', name: 'Chitwan National Park', source: parks, foreign: 2000, saarc: 1000, chinese: 2000, nepali: 150 },
].map((entry) => ({
  ...entry,
  rates: travelerCategories.map(({ id, label }) => ({ label, amount: entry[id] })),
}))
