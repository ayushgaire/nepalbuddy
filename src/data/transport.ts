// Where travellers book the legs of a journey themselves.
//
// Honesty notes:
// - NepalBuddy sells nothing and takes no payment. These are outbound links to
//   each company's own website, so the traveller books directly.
// - Operators come from the Civil Aviation Authority of Nepal's domestic
//   operator list (caanepal.gov.np/air-transports/domestic). Homepages were
//   matched to each airline from its own site or its public listing.
// - Fares, schedules and whether a foreign card works at checkout change and are
//   NOT shown here. Always confirm on the operator's site.

export const TRANSPORT_CHECKED = '23 December 2026'

export interface BookingOutlet {
  name: string
  url: string
  /** One short line on what it's good for. */
  note: string
}

/** Domestic airlines (fixed-wing), per CAAN's domestic operator list. */
export const AIRLINES: BookingOutlet[] = [
  { name: 'Buddha Air', url: 'https://www.buddhaair.com', note: 'Main trunk routes, Pokhara and the Terai' },
  { name: 'Yeti Airlines', url: 'https://www.yetiairlines.com', note: 'Trunk routes across Nepal' },
  { name: 'Shree Airlines', url: 'https://www.shreeairlines.com', note: 'Bhadrapur, Biratnagar, Nepalgunj and more' },
  { name: 'Nepal Airlines', url: 'https://www.nepalairlines.com.np', note: 'National carrier, remote airstrips' },
  { name: 'Summit Air', url: 'https://www.summitair.com.np', note: 'Lukla and mountain airstrips' },
  { name: 'Tara Air', url: 'https://taraair.com', note: 'Short mountain airstrips, Jomsom' },
]

/** Bus booking. BusSewa has a tourist-bus section and takes Visa / Mastercard. */
export const BUSES: BookingOutlet[] = [
  { name: 'BusSewa', url: 'https://bussewa.com', note: 'Online tickets, incl. tourist buses' },
]

export const TRANSPORT_SOURCE = {
  label: 'CAAN domestic operators',
  url: 'https://caanepal.gov.np/air-transports/domestic',
}
