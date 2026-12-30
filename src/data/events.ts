// ISO dates and concert start times are local to Nepal.
interface EventInfo {
  name: string
  subtitle: string
  date: string
  where: string
  blurb: string
  image: string
  imageNote?: string
}

export interface Festival extends EventInfo {
  spotlight?: boolean
  /** A traditional gathering place, not a confirmed venue for this year. */
  gatheringPlace?: string
  tentative?: boolean
}

export interface CuratedEvent extends EventInfo {
  venue: string
  startTime: string
  sourceUrl: string
  sourceLabel: string
}

export type Happening = Festival | CuratedEvent

// Hamro Patro covers 2083 BS. For the next Nepali year use the published
// festival calendar and mark projected dates explicitly.
export function eventSource(event: Happening) {
  if ('sourceUrl' in event) return { label: event.sourceLabel, url: event.sourceUrl }
  return event.date < '2027-04-14'
    ? { label: 'Hamro Patro', url: 'https://www.hamropatro.com/en/nepali-public-holidays/2083' }
    : { label: 'Amazing Kathmandu', url: 'https://www.amazingkathmandu.com/nepal-festival-calendar/' }
}

/** The element id an event has on the events page, for links to it. */
export function eventAnchor(event: Happening) {
  return `${event.date}-${event.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`
}

export function eventLocation(event: Happening) {
  return 'venue' in event ? `${event.venue}, ${event.where}` : event.gatheringPlace ?? event.where
}

export const FESTIVALS: Festival[] = [
  {
    name: 'Yomari Punhi',
    subtitle: 'Newar harvest festival',
    date: '2026-12-24',
    where: 'Kathmandu Valley',
    blurb: 'Newar families celebrate the rice harvest with yomari. Look for the pointed, steamed dumplings filled with sweet chaku or creamy khuwa.',
    image: '/images/event-yomari.jpg',
  },
  {
    name: 'Tamu Lhosar',
    spotlight: true,
    subtitle: 'Gurung New Year',
    date: '2026-12-30',
    where: 'Across Nepal',
    gatheringPlace: 'Tundikhel, Kathmandu',
    blurb: 'Gurung families welcome the new year with music, dancing and feasts. In Kathmandu, thousands traditionally gather on the open grounds at Tundikhel.',
    image: '/images/event-tamu.jpg',
  },
  {
    name: 'Prithvi Jayanti',
    subtitle: 'National Unity Day',
    date: '2027-01-11',
    where: 'Across Nepal',
    gatheringPlace: 'Singha Durbar, Kathmandu',
    blurb: 'Nepal marks the birth of Prithvi Narayan Shah. In Kathmandu, people lay garlands at his statue outside the main gate of Singha Durbar.',
    image: '/images/event-prithvi.jpg',
  },
  {
    name: 'Maghe Sankranti',
    subtitle: 'Midwinter festival',
    date: '2027-01-15',
    where: 'Across Nepal',
    gatheringPlace: 'Devghat',
    blurb: 'Pilgrims bathe at the river junction in Devghat. Across Nepal, families share sesame sweets, ghee and yams.',
    image: '/images/event-maghe.jpg',
  },
  {
    name: 'Sonam Lhosar',
    subtitle: 'Tamang New Year',
    date: '2027-02-07',
    where: 'Across Nepal',
    gatheringPlace: 'Tundikhel, Kathmandu',
    blurb: 'Tamang communities celebrate the new year with processions and music. Listen for the beat of the damphu, a round hand drum.',
    image: '/images/event-sonam.jpg',
  },
  {
    name: 'Maha Shivaratri',
    subtitle: 'The night of Shiva',
    date: '2027-03-06',
    where: 'Kathmandu',
    gatheringPlace: 'Pashupatinath Temple, Kathmandu',
    blurb: 'Sadhus and pilgrims gather at Pashupatinath for a night of worship. At dusk, lamps light the banks of the Bagmati during the aarati ceremony.',
    image: '/images/pashupatinath-temple.jpg',
  },
  {
    name: 'Holi',
    subtitle: 'Fagu Purnima',
    date: '2027-03-21',
    where: 'Kathmandu & the hills',
    gatheringPlace: 'Basantapur, Kathmandu',
    blurb: 'Clouds of coloured powder fill the streets around Basantapur. The Terai celebrates a day later.',
    image: '/images/event-holi.jpg',
  },
  {
    name: 'Nepali New Year',
    subtitle: 'Bisket Jatra',
    date: '2027-04-14',
    where: 'Across Nepal',
    gatheringPlace: 'Taumadhi Square, Bhaktapur',
    blurb: 'Nepal welcomes the year 2084. In Bhaktapur, crowds pull chariots through the streets during Bisket Jatra. Check the local schedule for procession days.',
    image: '/images/bhaktapur-durbar-square.jpg',
  },
  {
    name: 'Buddha Jayanti',
    subtitle: 'Buddha Purnima',
    date: '2027-05-20',
    tentative: true,
    where: 'Lumbini & Swayambhu',
    gatheringPlace: 'Maya Devi Temple, Lumbini',
    blurb: 'Pilgrims gather for prayer at the birthplace of the Buddha to honour his birth, enlightenment and passing.',
    image: '/images/lumbini.jpg',
  },
]

// Update only after checking the individual listings below.
export const EVENTS_CHECKED_ISO = '2026-12-29'

const concertPhoto = {
  image: '/images/event-music.jpg',
  imageNote: 'Illustrative photo',
}

export const CURATED_EVENTS: CuratedEvent[] = [
  {
    name: 'Bipul Chettri',
    subtitle: 'Pravah Nepal Tour',
    date: '2026-12-24',
    startTime: '17:00',
    venue: 'Jeevan Kunj, Maharajgunj',
    where: 'Kathmandu',
    blurb: 'Bipul Chettri and the Travelling Band bring their Himalayan folk songs to Kathmandu on the Pravah tour.',
    ...concertPhoto,
    sourceUrl: 'https://events.khalti.com/events/ET267ARRR95A',
    sourceLabel: 'Khalti Events',
  },
  {
    name: 'Muna Rokka',
    subtitle: 'Ekal Sanjh',
    date: '2027-02-06',
    startTime: '18:00',
    venue: 'Ujjwal Durbar Banquet',
    where: 'Lalitpur',
    blurb: 'Join Muna Rokka for an evening of live music with Kunti Moktan.',
    ...concertPhoto,
    sourceUrl: 'https://www.bandsintown.com/e/109229609-muna-rokka-at-ujjwal-durbar-banquet-pvt.-ltd.?came_from=281',
    sourceLabel: 'Bandsintown',
  },
  {
    name: 'Wangden Sherpa & The Cowboys',
    subtitle: 'New Year’s Day live',
    date: '2027-01-01',
    startTime: '21:00',
    venue: 'XO Club',
    where: 'Kathmandu',
    blurb: 'Wangden Sherpa & The Cowboys play live at XO Club in Thamel on New Year’s Day, with The Soul Nepal opening the night.',
    ...concertPhoto,
    sourceUrl: 'https://events.khalti.com/events/ET265RRLVHV2',
    sourceLabel: 'Khalti Events',
  },
  {
    name: 'Wrazan Presents HipHop Night',
    subtitle: 'Live hip-hop',
    date: '2027-01-13',
    startTime: '19:00',
    venue: 'Club NOVA',
    where: 'Kathmandu',
    blurb: 'A night of live hip-hop at Club NOVA in Thamel, presented by Wrazan.',
    ...concertPhoto,
    sourceUrl: 'https://events.khalti.com/events/ET26EJSJSU7S',
    sourceLabel: 'Khalti Events',
  },
  {
    name: 'Yama Buddha Holographic Concert',
    subtitle: 'Holographic tribute',
    date: '2027-01-15',
    startTime: '16:00',
    venue: 'Sallaghari Ground',
    where: 'Bhaktapur',
    blurb: 'A holographic tribute show brings the late Nepali rapper Yama Buddha back to the stage.',
    ...concertPhoto,
    sourceUrl: 'https://events.khalti.com/events/ET26D2HQ4HTJ',
    sourceLabel: 'Khalti Events',
  },
]
