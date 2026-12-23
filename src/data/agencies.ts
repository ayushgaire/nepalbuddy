import type { Agency } from './types'

/**
 * Authoritative directories for finding and verifying licensed operators.
 * These are the real, always-current sources — not a hand-picked list.
 */
export const AGENCY_DIRECTORIES = [
  {
    name: "TAAN — Trekking Agencies' Association of Nepal",
    desc: 'Official directory of ~2,300 licensed member operators.',
    url: 'https://www.taan.org.np/',
  },
  {
    name: 'Nepal Tourism Board',
    desc: 'Government tourism authority — operator, TIMS and permit information.',
    url: 'https://ntb.gov.np',
  },
]

/** Before paying a deposit, verify the operator and the route against these. */
export const AGENCY_VERIFY_LINKS = [
  { label: 'TAAN agency verification', url: 'https://www.taan.org.np/' },
  { label: 'Nepal Tourism Board TIMS guidance', url: 'https://ntb.gov.np/plan-your-trip/before-you-come/tims-card' },
  { label: 'Restricted-area trekking permits', url: 'https://ntb.gov.np/en/plan-your-trip/before-you-come/trekking-permit' },
]

function ag(a: Omit<Agency, 'maps'> & { maps?: string }): Agency {
  return {
    ...a,
    maps: a.maps ?? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(a.name + ', Nepal')}`,
  }
}

/**
 * Real, TAAN-listed trekking operators, chosen for route coverage and specialty.
 * "Direct Book" links to the operator's own fixed-departure, itinerary or booking
 * page where one exists, otherwise to its official enquiry channel (bookingKind:
 * 'request'). This isn't an endorsement — read genuine Google reviews and confirm
 * current licensing via TAAN before paying any deposit. Checked 7 December 2026.
 */
export const agencies: Agency[] = [
  ag({
    slug: 'nepal-hiking-team',
    name: 'Nepal Hiking Team',
    base: 'Kathmandu',
    bestFit: 'A good first comparison for scheduled Everest, Annapurna, Manaslu and Langtang departures.',
    website: 'https://www.nepalhikingteam.com/',
    bookingUrl: 'https://www.nepalhikingteam.com/fixed-departure',
    bookingKind: 'book',
    whatsapp: '+977 9851058678',
    email: 'sales@nepalhikingteam.com',
    tags: ['Everest', 'Annapurna', 'Manaslu', 'Langtang'],
  }),
  ag({
    slug: '3-sisters-adventure-trekking',
    name: '3 Sisters Adventure Trekking',
    base: 'Pokhara',
    bestFit: 'Women-led guiding and Annapurna trips — the company trains and employs women guides and assistants.',
    website: 'https://www.3sistersadventuretrek.com/welcome',
    bookingUrl: 'https://www.3sistersadventuretrek.com/welcome',
    bookingKind: 'request',
    bookingNote: 'Booking request',
    phones: [{ value: '+977 61 452066' }, { value: '+977 61 455515' }],
    email: 'info@3sisters.com.np',
    tags: ['Women-led', 'Annapurna'],
  }),
  ag({
    slug: 'nepal-eco-adventure',
    name: 'Nepal Eco Adventure',
    base: 'Thamel, Kathmandu',
    bestFit: 'Short Mardi Himal itineraries and alternatives for travellers comparing trek duration or Everest access.',
    website: 'https://nepalecoadventure.com/contact-us/',
    bookingUrl: 'https://nepalecoadventure.com/trip/5-days-mardi-himal-trek/',
    bookingKind: 'book',
    phones: [{ value: '+977 1 4701526' }, { value: '+977 9851170646' }],
    email: 'mail@nepalecoadventure.com',
    tags: ['Mardi Himal', 'Everest'],
  }),
  ag({
    slug: 'discovery-world-trekking',
    name: 'Discovery World Trekking',
    base: 'Kathmandu',
    bestFit: 'Upper Mustang and other established trekking routes, with detailed itineraries online.',
    website: 'https://www.discoveryworldtrekking.com/',
    bookingUrl: 'https://www.discoveryworldtrekking.com/trips/upper-mustang-trek',
    bookingKind: 'book',
    whatsapp: '+977 9840055491',
    email: 'info@discoveryworldtrekking.com',
    tags: ['Mustang'],
  }),
  ag({
    slug: 'royal-mountain-travel',
    name: 'Royal Mountain Travel',
    base: 'Kathmandu',
    bestFit: 'Pikey Peak and custom culture-plus-trekking itineraries. Gold at the 2022 WTM Responsible Tourism Awards.',
    website: 'https://royalmt.com.np/contact-us/',
    bookingUrl: 'https://royalmt.com.np/package/pikey-peak-trek/',
    bookingKind: 'book',
    phones: [{ value: '+977 1 4544376' }],
    email: 'info@royalmt.com.np',
    sources: [
      { label: 'Award record', url: 'https://responsibletourismpartnership.org/wtm-rest-of-the-world-responsible-tourism-awards-2022/' },
    ],
    tags: ['Pikey Peak', 'Custom'],
  }),
  ag({
    slug: 'explore-dolpo-treks',
    name: 'Explore Dolpo Treks & Expedition',
    base: 'Boudha, Kathmandu',
    bestFit: 'Upper and Lower Dolpo, Phoksundo and remote western routes — start here when the itinerary needs more logistics.',
    website: 'https://www.exploredolpotrekking.com/contact-us/',
    bookingUrl: 'https://www.exploredolpotrekking.com/upper-dolpo-trek/',
    bookingKind: 'book',
    phones: [{ value: '+977 9851025066' }],
    email: 'enquiry@exploredolpotrekking.com',
    tags: ['Dolpo', 'Far West'],
  }),
  ag({
    slug: 'nepal-adventure-team',
    name: 'Nepal Adventure Team',
    base: 'Thamel, Kathmandu',
    bestFit: 'Kanchenjunga Circuit in far-eastern Nepal, with a published itinerary covering both base camps.',
    website: 'https://nepaladventureteam.com/contact-us',
    bookingUrl: 'https://nepaladventureteam.com/trip/classic-kanchenjunga-circuit-trek',
    bookingKind: 'book',
    phones: [{ value: '+977 1 4516777' }],
    whatsapp: '+977 9851234322',
    email: 'info@nepaladventureteam.com',
    tags: ['Kanchenjunga'],
  }),
  ag({
    slug: 'nepal-sanctuary-treks',
    name: 'Nepal Sanctuary Treks',
    base: 'Chandol, Kathmandu',
    bestFit: 'Custom and school-group trekking, with published booking terms and dedicated school-trip planning.',
    website: 'https://www.nepalsanctuarytreks.com/',
    bookingUrl: 'https://www.nepalsanctuarytreks.com/contact-us/',
    bookingKind: 'request',
    bookingNote: 'Booking request',
    phones: [{ value: '+977 1 4531610' }],
    whatsapp: '+977 9851023043',
    email: 'info@nepalsanctuarytreks.com',
    tags: ['Custom', 'School groups'],
  }),
  ag({
    slug: 'asian-trekking',
    name: 'Asian Trekking',
    base: 'Thamel, Kathmandu',
    bestFit: 'Tailor-made trekking, peak climbing and expedition logistics — a specialist for technical objectives.',
    website: 'https://asian-trekking.com/nepal/',
    bookingUrl: 'https://asian-trekking.com/booking/',
    bookingKind: 'request',
    bookingNote: 'Booking request',
    phones: [{ value: '+977 1 4524249' }],
    email: 'contact@asian-trekking.com',
    tags: ['Expeditions', 'Peak climbing'],
  }),
  // ── Added 23 December 2026. Each read on its own site that day; licence or TAAN membership noted in sources. ──
  ag({ slug: 'kanchenjunga-guides', name: 'Kanchenjunga Guides', base: 'Thamel, Kathmandu', bestFit: 'Kanchenjunga north and south base camp treks, with a field office in Taplejung.', website: 'https://kanchenjungaguides.com/', bookingUrl: 'https://kanchenjungaguides.com/departures', bookingKind: 'book', phones: [{ value: '+977 1 5357629', label: 'SOS 24/7' }], whatsapp: '+977 9841619019', email: 'mail@kanchenjungaguides.com', tags: ['Kanchenjunga', 'Makalu'], sources: [{ label: 'TAAN member record', url: 'https://www.taan.org.np/members/1010' }] }),
  ag({ slug: 'mustang-trekking', name: 'Mustang Trekking', base: 'Kathmandu', bestFit: 'Upper Mustang only: treks, overland trips and Tiji or Yartung festival trips.', website: 'https://mustang-trekking.com/', bookingUrl: 'https://mustang-trekking.com/contact/', bookingKind: 'request', phones: [{ value: '+977 9851078748' }], whatsapp: '+977 9851078748', email: 'trek@mustang-trekking.com', tags: ['Mustang'], sources: [{ label: 'TAAN members list (N)', url: 'https://www.taan.org.np/members?l=n' }] }),
  ag({ slug: 'responsible-adventures', name: 'Responsible Adventures', base: 'Kathmandu', bestFit: 'Small carbon-neutral groups to remote places like Limi Valley and far-west homestays.', website: 'https://responsibleadventures.com/', bookingUrl: 'https://responsibleadventures.com/contact', bookingKind: 'request', phones: [{ value: '+977 9801082108' }], whatsapp: '+977 9801082108', email: 'raj@responsibleadventures.com', tags: ['Far West', 'Dolpo', 'Mustang'] }),
  ag({ slug: 'asian-hiking-team', name: 'Asian Hiking Team', base: 'Kathmandu', bestFit: 'Manaslu and Tsum Valley treks with set group dates you can book.', website: 'https://www.asianhikingteam.com/', bookingUrl: 'https://www.asianhikingteam.com/tsum-valley-trekking#fixed-dates', bookingKind: 'book', phones: [{ value: '+977 9841306857' }, { value: '+977 1 4520858' }], whatsapp: '+977 9841306857', email: 'info@asianhikingteam.com', tags: ['Manaslu', 'Makalu', 'Mustang'], sources: [{ label: 'TAAN members list (A)', url: 'https://www.taan.org.np/members?l=a' }] }),
  ag({ slug: 'nepal-social-treks', name: 'Nepal Social Treks & Expedition', base: 'Thamel, Kathmandu', bestFit: 'Treks where 10% of company income goes to rural social foundations.', website: 'https://www.nepalsocialtreks.com/', bookingUrl: 'https://nepalsocialtreks.com/contact-us/', bookingKind: 'request', phones: [{ value: '+977 9841365230' }], whatsapp: '+977 9841365230', tags: ['Annapurna', 'Everest', 'Langtang'], sources: [{ label: 'TAAN member record', url: 'https://www.taan.org.np/members/957' }] }),
  ag({ slug: 'pioneer-adventure', name: 'Pioneer Adventure', base: 'Budhanilkantha, Kathmandu', bestFit: 'Climbing-led operator for Mera, Island, Lobuche and other trekking peaks.', website: 'https://www.pioneeradventure.com/', bookingUrl: 'https://www.pioneeradventure.com/inquiry', bookingKind: 'request', phones: [{ value: '+977 1 4811067' }, { value: '+977 9851325603' }], whatsapp: '+977 9851325603', email: 'pioneeradvent@gmail.com', tags: ['Peak climbing', 'Everest'] }),
  ag({ slug: 'north-nepal-travel-trek', name: 'North Nepal Travel & Trek', base: 'Lakeside, Pokhara', bestFit: 'A Pokhara office for Annapurna treks that start in Pokhara.', website: 'https://northnepaltrek.com/', bookingUrl: 'https://northnepaltrek.com/contact-us', bookingKind: 'request', phones: [{ value: '+977 9856016904' }, { value: '+977 61 454885' }], whatsapp: '+977 9856016904', tags: ['Annapurna', 'Manaslu'], sources: [{ label: 'TAAN member record', url: 'https://taan.org.np/members/1911' }] }),
  ag({ slug: 'langtang-ri-trekking', name: 'Langtang Ri Trekking & Expedition', base: 'Kathmandu', bestFit: 'Long-running Langtang operator: Kyanjin Gompa, Gosaikunda and Laurebina Pass.', website: 'https://langtang.com/', bookingUrl: 'https://langtang.com/contact-us/', bookingKind: 'request', phones: [{ value: '+977 9851053635' }, { value: '+977 1 4524268' }], whatsapp: '+977 9851053635', email: 'info@langtang.com', tags: ['Langtang'], sources: [{ label: 'TAAN member record', url: 'https://taan.org.np/members/744' }] }),
]
