/**
 * Nepal's festival calendar — the real, recurring heartbeat of "what's happening".
 *
 * WHY THIS IS CURATED, NOT AUTO-SCRAPED
 * There is no public, legally reusable, machine-readable feed of Nepal's events we
 * can ingest and honestly call "live". The one category that is real, recurring and
 * datable in advance is the festival calendar, so that is what we publish here —
 * hand-curated from multiple almanacs and travel calendars, every date carrying its
 * sources. One-off events (concerts, expos, races) are taken by organiser submission
 * (see EventsPage) rather than invented.
 *
 * DATES ARE ESTIMATES UNTIL THE GOVERNMENT NOTICE
 * Almost every Nepali festival follows the lunar / Bikram Sambat calendar and shifts
 * each year. The Government of Nepal publishes the binding dates in the Nepal Gazette
 * closer to the time; until then these are the best cross-referenced estimates, which
 * is exactly what `confidence` and `dateNote` record. Never present them as confirmed.
 *
 * Last reviewed against sources: 7 December 2026 (see EVENTS_LAST_UPDATED).
 */

export type EventCategory = 'Festival' | 'Cultural' | 'Spiritual'

export type EventInterest = 'culture' | 'spiritual' | 'family' | 'food' | 'music'

/** How sure we are of the specific calendar date. */
export type DateConfidence = 'expected' | 'approx'

export interface NepalEvent {
  slug: string
  name: string
  /** One-line "what it is", in plain language. */
  summary: string
  category: EventCategory
  interests: EventInterest[]
  /** Headline date, ISO `YYYY-MM-DD` (the main day for multi-day festivals). */
  start: string
  /** Last day, for multi-day festivals where the span is worth showing. */
  end?: string
  confidence: DateConfidence
  /** The honest caveat for this date — region split, source conflict, or span. */
  dateNote?: string
  location: string
  sources: { label: string; url: string }[]
}

export const EVENTS_LAST_UPDATED = '2026-12-07'

/** The authoritative source of truth these estimates defer to. */
export const EVENTS_SOURCE_OF_TRUTH = {
  label: 'Government of Nepal public-holiday notice (Nepal Gazette)',
  url: 'https://en.wikipedia.org/wiki/Public_holidays_in_Nepal',
}

// Reused source references, so each event cites where its date actually came from.
const SACRED = { label: 'Nepal festival calendar 2027', url: 'https://sacredtrails.com.np/nepal-festival-calendar-2027/' }
const CALLABS = { label: 'Nepal public holidays 2027', url: 'https://www.calendarlabs.com/holidays/nepal/2027' }
const EVEREST = { label: 'Dashain & Tihar 2027 guide', url: 'https://theeverestholiday.com/blog/dashain-and-tihar-2027-in-nepal-dates-closures-and-trekking' }
const WIKI_NY = { label: 'Nepali New Year (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Nepali_New_Year' }
const TAD_TAMU = { label: 'Tamu Lhosar (timeanddate)', url: 'https://www.timeanddate.com/holidays/nepal/tamu-lhosar' }

/**
 * Upcoming Nepali festivals, December 2026 onward. Ordered here by date for
 * readability; the UI re-sorts and filters out any whose end date has passed.
 */
export const events: NepalEvent[] = [
  {
    slug: 'tamu-lhosar',
    name: 'Tamu Lhosar',
    summary: 'The Gurung New Year — communal feasts, song and dance, biggest at Kathmandu’s Tundikhel.',
    category: 'Cultural',
    interests: ['culture', 'family'],
    start: '2026-12-30',
    confidence: 'expected',
    dateNote: 'Poush 15, 2083 BS. Listed as an optional holiday.',
    location: 'Kathmandu (Tundikhel) & Gurung communities',
    sources: [TAD_TAMU, SACRED],
  },
  {
    slug: 'maghe-sankranti',
    name: 'Maghe Sankranti',
    summary: 'Midwinter turning point — ritual river baths and warming foods like til, ghee and sweet potato.',
    category: 'Festival',
    interests: ['culture', 'food', 'spiritual'],
    start: '2027-01-15',
    confidence: 'expected',
    location: 'Sankhamul, Devghat & river ghats nationwide',
    sources: [CALLABS, SACRED],
  },
  {
    slug: 'sonam-lhosar',
    name: 'Sonam Lhosar',
    summary: 'The Tamang New Year, welcoming a new animal year with music, dance and family gatherings.',
    category: 'Cultural',
    interests: ['culture', 'family'],
    start: '2027-02-07',
    confidence: 'expected',
    location: 'Kathmandu (Tundikhel) & Tamang communities',
    sources: [SACRED, CALLABS],
  },
  {
    slug: 'maha-shivaratri',
    name: 'Maha Shivaratri',
    summary: 'The great night of Shiva — sadhus, bonfires and all-night worship, centred on Pashupatinath.',
    category: 'Spiritual',
    interests: ['spiritual', 'culture'],
    start: '2027-03-06',
    confidence: 'expected',
    location: 'Pashupatinath Temple, Kathmandu',
    sources: [CALLABS, SACRED],
  },
  {
    slug: 'gyalpo-lhosar',
    name: 'Gyalpo Lhosar',
    summary: 'The Tibetan & Sherpa New Year, with masked monastery dances in the Himalayan regions.',
    category: 'Cultural',
    interests: ['culture', 'spiritual'],
    start: '2027-03-09',
    confidence: 'expected',
    location: 'Boudhanath & Himalayan regions',
    sources: [SACRED, CALLABS],
  },
  {
    slug: 'holi',
    name: 'Holi (Fagu Purnima)',
    summary: 'The festival of colours — streets, squares and lakesides turn into a day-long colour fight.',
    category: 'Festival',
    interests: ['culture', 'music', 'family'],
    start: '2027-03-21',
    confidence: 'approx',
    dateNote: 'Hill areas incl. Kathmandu on 21 Mar; the Terai celebrates a day later, on 22 Mar.',
    location: 'Kathmandu, Pokhara & nationwide',
    sources: [SACRED, CALLABS],
  },
  {
    slug: 'nepali-new-year-bisket-jatra',
    name: 'Nepali New Year & Bisket Jatra',
    summary: 'Bikram Sambat 2084 begins, marked by Bhaktapur’s chariot-pulling Bisket Jatra.',
    category: 'Festival',
    interests: ['culture', 'family'],
    start: '2027-04-14',
    confidence: 'expected',
    dateNote: 'Solar New Year (stable year to year). Bisket Jatra runs several days around it in Bhaktapur.',
    location: 'Bhaktapur & nationwide',
    sources: [WIKI_NY, SACRED],
  },
  {
    slug: 'ram-navami',
    name: 'Ram Navami',
    summary: 'The birth of Lord Ram, most intense at the Janaki Temple in Janakpur.',
    category: 'Spiritual',
    interests: ['spiritual', 'culture'],
    start: '2027-04-15',
    confidence: 'expected',
    location: 'Janakpur (Janaki Temple)',
    sources: [CALLABS, SACRED],
  },
  {
    slug: 'buddha-jayanti',
    name: 'Buddha Jayanti',
    summary: 'The Buddha’s birth, enlightenment and passing, honoured on the full moon at Lumbini and the valley stupas.',
    category: 'Spiritual',
    interests: ['spiritual', 'culture'],
    start: '2027-05-20',
    confidence: 'approx',
    dateNote: 'Most calendars give 20 May; one lists 12 May — confirm via the official notice.',
    location: 'Lumbini, Swayambhunath & Boudhanath',
    sources: [CALLABS, SACRED],
  },
  {
    slug: 'dashain',
    name: 'Dashain (Vijaya Dashami)',
    summary: 'Nepal’s longest and largest festival — families reunite, elders give tika and the country slows to a stop.',
    category: 'Festival',
    interests: ['culture', 'family', 'food'],
    start: '2027-10-10',
    confidence: 'expected',
    dateNote: '15-day festival; main days early–mid October (Fulpati ~6 Oct, Vijaya Dashami ~10 Oct). Expect wide closures.',
    location: 'Nationwide',
    sources: [EVEREST, CALLABS],
  },
  {
    slug: 'tihar',
    name: 'Tihar (Deepawali)',
    summary: 'The five-day festival of lights — oil lamps, marigold garlands, honoured animals and Bhai Tika.',
    category: 'Festival',
    interests: ['culture', 'family', 'music'],
    start: '2027-10-29',
    end: '2027-10-31',
    confidence: 'expected',
    dateNote: 'Laxmi Puja ~29 Oct, Bhai Tika ~31 Oct.',
    location: 'Nationwide',
    sources: [EVEREST, CALLABS],
  },
]
