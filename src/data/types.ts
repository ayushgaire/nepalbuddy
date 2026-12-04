export type Category =
  | 'Treks'
  | 'Day Hikes'
  | 'Religious Sites'
  | 'Heritage & Cities'
  | 'Wildlife & Safari'
  | 'Lakes'
  | 'Viewpoints'
  | 'Waterfalls'
  | 'Caves'
  | 'Adventure'

export type Difficulty = 'Easy' | 'Moderate' | 'Challenging' | 'Difficult' | 'Extreme'

export interface RouteStop {
  day?: string
  name: string
  altitude?: string
  note?: string
}

export interface Destination {
  slug: string
  name: string
  shortName?: string
  category: Category
  region: string
  /** Real-world location [lat, lng]. Approximate point for the place/region. */
  lat?: number
  lng?: number
  tagline: string
  summary: string
  /** Longer narrative shown on the detail page overview. */
  about?: string
  difficulty?: Difficulty
  durationDays?: string
  maxAltitude?: string
  startPoint?: string
  bestSeason?: string
  costPerDayMin?: number
  costPerDayMax?: number
  image: string
  gallery?: string[]
  featured?: boolean
  gem?: boolean
  popular?: boolean
  highlights?: string[]
  route?: RouteStop[]
  /** Permits required with approximate costs (clearly marked when indicative). */
  permits?: { name: string; cost: string; note?: string }[]
  goodToKnow?: string[]
  /** Short trips grouping used on the "How long do you have?" home section. */
  durationBucket?: 'weekend' | 'week' | 'long'
  /** Content that still needs verification/expansion. */
  contentStatus?: 'complete' | 'needs-detail'
  /** Authoritative external reference (official site, UNESCO, park authority, or Wikipedia). */
  officialUrl?: string
  /** Human label for officialUrl, e.g. "UNESCO", "Park authority", "Wikipedia". */
  officialLabel?: string
}

export interface Activity {
  slug: string
  name: string
  blurb: string
  image: string
  locations: string[]
  season?: string
  priceFrom?: string
}

export interface Hotel {
  slug: string
  name: string
  location: string
  tier: 'Luxury' | 'Boutique' | 'Resort' | 'Mid-range' | 'Budget' | 'Lodge'
  rating: number
  pricePerNight: number
  image: string
  blurb?: string
}

export interface Agency {
  name: string
  /** Operator's own official website (verified to resolve). */
  website: string
  /** Google Maps search URL — real reviews live at the source, not fabricated here. */
  maps: string
}

export interface Permit {
  slug: string
  name: string
  region: string
  cost: string
  issuedBy: string
  requiredFor: string
  notes?: string
}
