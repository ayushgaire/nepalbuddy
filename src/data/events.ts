/* ───────────── What's happening in Nepal — honest, dated event data ─────────────

   NepalBuddy never invents happenings. This file holds two honest kinds of data:

   1. FESTIVALS — recurring cultural festivals whose dates are published widely.
      Most follow Nepal's lunar calendar and shift a little every year, so each
      carries `lunar` and the section tells the reader to confirm against the
      official notice. Dates below are the widely-agreed 2026–27 dates; where
      sources disagreed badly (Dashain, Tihar, the exact Lhosar days) they are
      left out rather than guessed.

   2. CURATED — real one-off events (concerts, expos) found by research. These
      go stale, so each carries its own source link and the whole set is stamped
      with EVENTS_CHECKED_ISO. The UI shows "checked on <date> — confirm with the
      source", never a live/invented freshness.

   Sources (checked 11 Dec 2026):
   - Festival dates: amazingkathmandu.com/nepal-festival-calendar,
     theeverestholiday.com, swotahtravel.com — cross-checked; lunar dates still
     subject to the Ministry of Home Affairs / Nepal Gazette notice.
   - Expos: allevents.in/kathmandu/Exhibitions
   - Concerts: events.khalti.com, bandsintown.com/c/kathmandu-nepal
*/

/** The day the curated events below were last checked by a human. */
export const EVENTS_CHECKED_ISO = '2026-12-11'

/** Where the festival dates were cross-checked. */
export const FESTIVAL_SOURCE = {
  label: 'Nepal festival calendar',
  url: 'https://www.amazingkathmandu.com/nepal-festival-calendar/',
} as const

export interface Festival {
  name: string
  /** Widely-published date for this cycle, ISO yyyy-mm-dd. */
  date: string
  /** Where it centres, for the reader. */
  where: string
  blurb: string
  /** True when the date follows the lunar calendar and shifts year to year. */
  lunar: boolean
  /** A real catalogue place photo that represents where the festival centres —
      an honest, attractive image, never generic stock. */
  imageSlug: string
}

/* Upcoming recurring festivals, earliest first. Only dates that sources agree
   on are listed; the section filters to those still ahead of today. */
export const FESTIVALS: Festival[] = [
  {
    name: 'Tamu Lhosar',
    date: '2026-12-30',
    where: 'Nationwide · Gurung communities',
    blurb: 'Gurung New Year — feasting, circle dances and community gatherings.',
    lunar: false,
    imageSlug: 'pokhara',
  },
  {
    name: 'Prithvi Jayanti (National Unity Day)',
    date: '2027-01-11',
    where: 'Nationwide',
    blurb: 'Marks the birth of Prithvi Narayan Shah, who unified Nepal.',
    lunar: false,
    imageSlug: 'kathmandu-durbar-square',
  },
  {
    name: 'Maghe Sankranti',
    date: '2027-01-15',
    where: 'Nationwide · Devghat, Patan',
    blurb: 'Midwinter turning point — til laddu, ghee, yam and holy-river dips.',
    lunar: false,
    imageSlug: 'panauti',
  },
  {
    name: 'Sonam Lhosar',
    date: '2027-02-07',
    where: 'Nationwide · Tamang communities',
    blurb: 'Tamang New Year — processions, drums and traditional dress.',
    lunar: true,
    imageSlug: 'boudhanath-stupa',
  },
  {
    name: 'Maha Shivaratri',
    date: '2027-03-06',
    where: 'Pashupatinath, Kathmandu',
    blurb: "Sadhus and pilgrims fill Pashupatinath for Shiva's great night.",
    lunar: true,
    imageSlug: 'pashupatinath-temple',
  },
  {
    name: 'Holi (Fagu Purnima)',
    date: '2027-03-21',
    where: 'Kathmandu & the hills',
    blurb: 'Colours, water and music fill the streets; the Terai marks it a day later.',
    lunar: true,
    imageSlug: 'kathmandu-durbar-square',
  },
  {
    name: 'Nepali New Year 2084 & Bisket Jatra',
    date: '2027-04-14',
    where: 'Nationwide · Bhaktapur',
    blurb: "Bikram Sambat new year, with Bhaktapur's chariot-pulling Bisket Jatra.",
    lunar: false,
    imageSlug: 'bhaktapur-durbar-square',
  },
  {
    name: 'Buddha Jayanti',
    date: '2027-05-20',
    where: 'Lumbini & Swayambhu',
    blurb: "Buddha's birth, enlightenment and passing honoured at the great stupas.",
    lunar: true,
    imageSlug: 'lumbini',
  },
]

export type EventKind = 'Concert' | 'Expo' | 'Theatre'

export interface CuratedEvent {
  name: string
  kind: EventKind
  /** Start date, ISO yyyy-mm-dd — used for sorting and "upcoming" filtering. */
  date: string
  /** Human date as published (handles ranges), e.g. "17–19 Jan 2027". */
  dateLabel: string
  where: string
  blurb: string
  /** The listing we actually checked — shown as a link so readers can confirm. */
  sourceUrl: string
  sourceLabel: string
}

/* Real, researched one-off events. Each links to where it was found so the
   reader can confirm the date and buy tickets. These rot — keep EVENTS_CHECKED_ISO
   honest and re-check before relying on them. */
export const CURATED_EVENTS: CuratedEvent[] = [
  {
    name: 'Bipul Chettri — Pravah Nepal Tour',
    kind: 'Concert',
    date: '2026-12-24',
    dateLabel: '24 Dec 2026',
    where: 'Jeevan Kunj, Maharajgunj, Kathmandu',
    blurb: 'Himalayan folk-rounded songwriting, live.',
    sourceUrl: 'https://events.khalti.com/',
    sourceLabel: 'Khalti Events',
  },
  {
    name: 'Himalayan Green Energy Expo',
    kind: 'Expo',
    date: '2027-01-17',
    dateLabel: '17–19 Jan 2027',
    where: 'Bhrikutimandap, Kathmandu',
    blurb: 'Energy, tourism and investment showcase — its fifth edition.',
    sourceUrl: 'https://allevents.in/kathmandu/Exhibitions',
    sourceLabel: 'AllEvents',
  },
  {
    name: 'Nepal Wood International Expo',
    kind: 'Expo',
    date: '2027-01-27',
    dateLabel: '27 Jan 2027',
    where: 'Bhrikutimandap, Kathmandu',
    blurb: 'Wood, furniture and interior-design trade show.',
    sourceUrl: 'https://allevents.in/kathmandu/Exhibitions',
    sourceLabel: 'AllEvents',
  },
  {
    name: 'Muna Rokka — Live',
    kind: 'Concert',
    date: '2027-02-06',
    dateLabel: '6 Feb 2027',
    where: 'Ujjwal Durbar Banquet, Kathmandu',
    blurb: 'An evening with one of Nepal’s popular contemporary voices.',
    sourceUrl: 'https://www.bandsintown.com/c/kathmandu-nepal',
    sourceLabel: 'Bandsintown',
  },
  {
    name: 'Nepal Buildcon International Expo',
    kind: 'Expo',
    date: '2027-02-24',
    dateLabel: '24 Feb 2027',
    where: 'Bhrikutimandap, Kathmandu',
    blurb: 'Construction, building materials and interiors.',
    sourceUrl: 'https://allevents.in/kathmandu/Exhibitions',
    sourceLabel: 'AllEvents',
  },
]
