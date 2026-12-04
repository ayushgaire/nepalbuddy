import type { Agency } from './types'

/**
 * Authoritative directories for finding and verifying licensed operators.
 * These are the real, always-current sources — not a hand-picked list.
 */
export const AGENCY_DIRECTORIES = [
  {
    name: "TAAN — Trekking Agencies' Association of Nepal",
    desc: 'Official directory of ~2,300 licensed member operators.',
    url: 'https://www.taan.org.np/members',
  },
  {
    name: 'Nepal Tourism Board',
    desc: 'Government tourism authority — operator and permit information.',
    url: 'https://ntb.gov.np',
  },
]

function ag(name: string, website: string): Agency {
  return {
    name,
    website,
    maps: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(name + ', Kathmandu, Nepal')}`,
  }
}

/**
 * A few established, independently-run Nepal trekking companies. Each official
 * website was verified to resolve. This is NOT an endorsement, and ratings are
 * deliberately not reproduced here — read genuine reviews on each company's
 * Google listing, and confirm current licensing via TAAN before booking.
 */
export const agencies: Agency[] = [
  ag('Ace the Himalaya', 'https://www.acethehimalaya.com'),
  ag('Himalayan Glacier', 'https://www.himalayanglacier.com'),
  ag('Nepal Hiking Team', 'https://www.nepalhikingteam.com'),
  ag('Himalayan Masters', 'https://himalayan-masters.com'),
  ag('Welcome Nepal Treks', 'https://welcomenepaltreks.com'),
]
