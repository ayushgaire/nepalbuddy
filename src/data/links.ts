import wikiLinks from './wiki-links.json'

export interface PlaceLink {
  url: string
  label: string
}

/**
 * Authoritative references per destination.
 *
 * - `OFFICIAL` holds hand-verified official / UNESCO links for the places that
 *   have one (the Kathmandu Valley and Lumbini World Heritage sites, the two
 *   natural World Heritage national parks).
 * - Every other place falls back to its English Wikipedia article
 *   (`wiki-links.json`, generated from the live Wikipedia API). These are real,
 *   verifiable reference pages — not invented links.
 */
const OFFICIAL: Record<string, PlaceLink> = {
  // Kathmandu Valley — UNESCO World Heritage (ref. 121)
  'kathmandu-durbar-square': { url: 'https://whc.unesco.org/en/list/121', label: 'UNESCO World Heritage' },
  'patan-durbar-square': { url: 'https://whc.unesco.org/en/list/121', label: 'UNESCO World Heritage' },
  'bhaktapur-durbar-square': { url: 'https://whc.unesco.org/en/list/121', label: 'UNESCO World Heritage' },
  'pashupatinath-temple': { url: 'https://whc.unesco.org/en/list/121', label: 'UNESCO World Heritage' },
  'boudhanath-stupa': { url: 'https://whc.unesco.org/en/list/121', label: 'UNESCO World Heritage' },
  'swayambhunath': { url: 'https://whc.unesco.org/en/list/121', label: 'UNESCO World Heritage' },
  // Lumbini — UNESCO World Heritage (ref. 666)
  'lumbini': { url: 'https://whc.unesco.org/en/list/666', label: 'UNESCO World Heritage' },
  // Chitwan National Park — UNESCO World Heritage (ref. 284)
  'chitwan-national-park': { url: 'https://whc.unesco.org/en/list/284', label: 'UNESCO World Heritage' },
  // Sagarmatha National Park — UNESCO World Heritage (ref. 120)
  'everest': { url: 'https://whc.unesco.org/en/list/120', label: 'UNESCO World Heritage' },
  'everest-base-camp': { url: 'https://whc.unesco.org/en/list/120', label: 'UNESCO World Heritage' },
  'everest-base-camp-gokyo': { url: 'https://whc.unesco.org/en/list/120', label: 'UNESCO World Heritage' },
  'everest-three-passes': { url: 'https://whc.unesco.org/en/list/120', label: 'UNESCO World Heritage' },
  'gokyo-lakes': { url: 'https://whc.unesco.org/en/list/120', label: 'UNESCO World Heritage' },
  'khumjung': { url: 'https://whc.unesco.org/en/list/120', label: 'UNESCO World Heritage' },
}

const WIKI = wikiLinks as Record<string, string>

export const LINKS: Record<string, PlaceLink> = Object.fromEntries(
  // start from every Wikipedia reference, then let OFFICIAL override
  [
    ...Object.entries(WIKI).map(([slug, url]) => [slug, { url, label: 'Wikipedia' } as PlaceLink]),
    ...Object.entries(OFFICIAL),
  ],
)
