import type { PermitId } from './permitFees'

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
  /** `fees` points into data/permitFees; without it the fee reads as not confirmed. */
  permits?: { name: string; fees?: PermitId[]; note?: string }[]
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

/* ───────────── Listings: stays, activities, trekking agencies ─────────────
   Every field below is real, provider-published information. "Direct Book" links
   to the most specific official booking/ticket/reservation page where one exists;
   where a provider only takes reservations by enquiry form, WhatsApp or phone, the
   link goes to that official channel and `bookingKind: 'request'` surfaces a note. */

export interface ListingLink {
  label: string
  url: string
}
export interface ListingPhone {
  /** Role shown on the chip, e.g. "reception", "sales"; omit for a plain "Call". */
  label?: string
  value: string
}
export type BookingKind = 'book' | 'request'

/** Booking + public-contact details shared by every listing type. */
export interface BookingInfo {
  /** Direct Book target — the most specific official booking/ticket/enquiry URL. */
  bookingUrl: string
  bookingKind: BookingKind
  /** Note under the button for 'request' listings; defaults to "Confirm with the provider". */
  bookingNote?: string
  phones?: ListingPhone[]
  /** WhatsApp number as published (e.g. "+977 98…"). */
  whatsapp?: string
  email?: string
  /** Official site/home when the Direct Book link is a deep product page. */
  officialUrl?: string
  /** Supporting sources and industry records (MICHELIN, TAAN, awards, NTB…). */
  sources?: ListingLink[]
}

export type StayCategory =
  | 'Luxury & resorts'
  | 'Boutique & heritage'
  | 'Mid-range & regional'
  | 'Lodges & camps'
  | 'Homestays'

export interface Hotel extends BookingInfo {
  bookingAction?: 'Request a stay' | 'View property site'
  slug: string
  name: string
  location: string
  category: StayCategory
  description: string
  image: string
  /** True when `image` is a representative photo of the area, not the property itself. */
  imageIsArea?: boolean
}

export interface Activity extends BookingInfo {
  slug: string
  /** The experience, e.g. "Tandem paragliding". */
  name: string
  /** The operator who runs it, e.g. "Sunrise Paragliding". */
  operator: string
  location: string
  description: string
  image: string
  tags?: string[]
}

export interface Agency extends BookingInfo {
  slug: string
  name: string
  base: string
  /** Route/specialty fit. */
  bestFit: string
  /** Operator's own official website (kept for the destination detail page). */
  website: string
  /** Google Maps search URL — real reviews live at the source, not fabricated here. */
  maps: string
  tags?: string[]
}

export interface Permit {
  slug: string
  name: string
  region: string
  fees?: PermitId[]
  issuedBy: string
  requiredFor: string
  notes?: string
}
