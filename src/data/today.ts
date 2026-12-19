// Sourced activity metadata for the homepage "What to do today" section.
//
// Nothing here is live. Each activity is a real place already in the catalogue
// (its slug drives the /destinations/:slug plan link and the map pin via COORDS),
// tagged with the months it is a sensible day pick and whether it is an outdoor
// or a sheltered/indoor option. The seasonal engine (lib/today.ts) re-evaluates
// eligibility against Nepal-local time on every refresh, so no season word is
// hardcoded in the UI. `reviewed` is the last date a human checked the entry;
// `source` is where the seasonal/access info comes from.

export type ActivityKind = 'outdoor' | 'indoor'

export interface TodayActivity {
  /** Catalogue slug — must exist in COORDS / destinations. */
  slug: string
  /** Activity-led title, e.g. "Patan Durbar Square & Museum". */
  title: string
  /** One honest sentence on why it fits this region and season. */
  why: string
  /** Outdoor, or an indoor/sheltered alternative for poor weather. */
  kind: ActivityKind
  /** Two-or-three-word descriptor shown next to the kind, e.g. "Stupa walk". */
  tag?: string
  /** Eligible months (1–12). Arrays may wrap the year, e.g. [10,11,12,1,2]. */
  months: number[]
  source: { label: string; url: string }
  /** ISO date the entry was last reviewed. */
  reviewed: string
}

export interface TodayRegion {
  key: string
  name: string
  /** Map centre for the preview [lat, lng]. */
  center: [number, number]
  /** Substrings matched against hotel `location` to decide if stays exist nearby. */
  stayMatch: string[]
  activities: TodayActivity[]
}

const ALL_YEAR = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
// Clear mountain-view / dry season that crosses the New Year.
const CLEAR_SEASON = [10, 11, 12, 1, 2, 3, 4]

const NTB = { label: 'Nepal Tourism Board', url: 'https://ntb.gov.np/' }

export const TODAY_REGIONS: TodayRegion[] = [
  {
    key: 'kathmandu-valley',
    name: 'Kathmandu Valley',
    center: [27.7172, 85.324],
    stayMatch: ['Kathmandu', 'Patan', 'Lalitpur', 'Bhaktapur', 'Thamel', 'Boudha', 'Durbar'],
    activities: [
      {
        slug: 'bhaktapur-durbar-square',
        title: 'Wander Bhaktapur Durbar Square',
        why: 'A car-free medieval city of temples and pottery lanes — an easy Valley day on foot, clearest on dry winter mornings.',
        kind: 'outdoor',
        tag: 'Temple city',
        months: ALL_YEAR,
        source: NTB,
        reviewed: '2026-12-01',
      },
      {
        slug: 'patan-durbar-square',
        title: 'Patan Durbar Square & Museum',
        why: 'The Patan Museum inside the royal palace is a sheltered pick when it is wet or cold outside.',
        kind: 'indoor',
        tag: 'Palace galleries',
        months: ALL_YEAR,
        source: NTB,
        reviewed: '2026-12-01',
      },
      {
        slug: 'boudhanath-stupa',
        title: 'Afternoon kora at Boudhanath',
        why: "Circle Nepal's largest stupa with pilgrims at dusk, with rooftop cafés ringing the square.",
        kind: 'outdoor',
        tag: 'Stupa walk',
        months: ALL_YEAR,
        source: NTB,
        reviewed: '2026-12-01',
      },
      {
        slug: 'swayambhunath',
        title: 'Climb to Swayambhunath',
        why: 'A hilltop stupa with a wide view back over the Valley — a short, rewarding morning outing.',
        kind: 'outdoor',
        tag: 'Hilltop stupa',
        months: ALL_YEAR,
        source: NTB,
        reviewed: '2026-12-01',
      },
      {
        slug: 'nagarkot',
        title: 'Nagarkot Himalayan sunrise',
        why: 'From autumn to spring the skies off the Valley rim are clear enough for a Himalayan sunrise worth the early start.',
        kind: 'outdoor',
        tag: 'Himalayan sunrise',
        months: CLEAR_SEASON,
        source: NTB,
        reviewed: '2026-12-01',
      },
      {
        slug: 'namobuddha',
        title: 'Namobuddha monastery walk',
        why: 'A calm hilltop monastery east of the Valley, good for a quiet half-day in fair weather.',
        kind: 'outdoor',
        tag: 'Monastery walk',
        months: ALL_YEAR,
        source: NTB,
        reviewed: '2026-12-01',
      },
      {
        slug: 'pashupatinath-temple',
        title: 'Pashupatinath riverside temples',
        why: "Nepal's holiest Shiva complex on the Bagmati — cremation ghats, sadhus and shrines you can walk any day of the year.",
        kind: 'outdoor',
        tag: 'Riverside temple',
        months: ALL_YEAR,
        source: NTB,
        reviewed: '2026-12-19',
      },
      {
        slug: 'kathmandu-durbar-square',
        title: 'Kathmandu Durbar Square',
        why: 'The old royal plaza of Hanuman Dhoka, with the Kumari house and palace courtyards — an easy city walk in any season.',
        kind: 'outdoor',
        tag: 'Royal plaza',
        months: ALL_YEAR,
        source: NTB,
        reviewed: '2026-12-19',
      },
      {
        slug: 'chandragiri-hills',
        title: 'Chandragiri cable-car viewpoint',
        why: 'A cable car lifts you to a Valley-rim ridge with a temple and, on clear dry-season days, a long Himalayan skyline.',
        kind: 'outdoor',
        tag: 'Cable-car view',
        months: CLEAR_SEASON,
        source: NTB,
        reviewed: '2026-12-19',
      },
    ],
  },
  {
    key: 'pokhara-lakes',
    name: 'Pokhara & the lakes',
    center: [28.2096, 83.9856],
    stayMatch: ['Pokhara', 'Lakeside', 'Phewa'],
    activities: [
      {
        slug: 'phewa-lake',
        title: 'Row out on Phewa Lake',
        why: 'A calm paddle to the Tal Barahi temple with the Annapurnas behind the water on a clear day.',
        kind: 'outdoor',
        tag: 'Lake row',
        months: [9, 10, 11, 12, 1, 2, 3, 4, 5],
        source: NTB,
        reviewed: '2026-12-01',
      },
      {
        slug: 'sarangkot',
        title: 'Sarangkot sunrise viewpoint',
        why: 'Clear autumn-to-spring mornings light up Machhapuchhre and the Annapurna range from the ridge above Pokhara.',
        kind: 'outdoor',
        tag: 'Sunrise ridge',
        months: CLEAR_SEASON,
        source: NTB,
        reviewed: '2026-12-01',
      },
      {
        slug: 'gupteshwor-cave',
        title: "Gupteshwor Cave & Devi's Fall",
        why: 'A limestone cave beside the falls — a dry, sheltered stop when the weather turns.',
        kind: 'indoor',
        tag: 'Cave & falls',
        months: ALL_YEAR,
        source: NTB,
        reviewed: '2026-12-01',
      },
      {
        slug: 'mahendra-cave',
        title: 'Mahendra Cave',
        why: 'An easy limestone cave on the edge of town, a good indoor hour on a rainy afternoon.',
        kind: 'indoor',
        tag: 'Limestone cave',
        months: ALL_YEAR,
        source: NTB,
        reviewed: '2026-12-01',
      },
      {
        slug: 'paragliding-pokhara',
        title: 'Tandem paragliding over Phewa',
        why: 'Pokhara is one of the world’s great flying sites in the dry season — best booked for a clear, calm morning.',
        kind: 'outdoor',
        tag: 'Tandem flight',
        months: [9, 10, 11, 12, 1, 2, 3, 4],
        source: NTB,
        reviewed: '2026-12-01',
      },
      {
        slug: 'begnas-lake',
        title: 'Quiet day at Begnas Lake',
        why: "Pokhara's quieter lake, good for a boat, a lakeside lunch and a slow afternoon.",
        kind: 'outdoor',
        tag: 'Quiet lake',
        months: [9, 10, 11, 12, 1, 2, 3, 4, 5],
        source: NTB,
        reviewed: '2026-12-01',
      },
      {
        slug: 'international-mountain-museum',
        title: 'International Mountain Museum',
        why: "A big indoor museum of the Himalaya and its climbers — the dry, all-weather pick on Pokhara's south side.",
        kind: 'indoor',
        tag: 'Mountain museum',
        months: ALL_YEAR,
        source: NTB,
        reviewed: '2026-12-19',
      },
      {
        slug: 'world-peace-pagoda',
        title: 'World Peace Pagoda',
        why: 'A white hilltop stupa across Phewa Lake that frames the Annapurnas on a clear autumn-to-spring morning.',
        kind: 'outdoor',
        tag: 'Peace pagoda',
        months: CLEAR_SEASON,
        source: NTB,
        reviewed: '2026-12-19',
      },
      {
        slug: 'bindhyabasini-temple',
        title: 'Bindhyabasini Temple',
        why: "Old Pokhara's hilltop Bhagwati temple — a relaxed cultural stop with valley views, open year-round.",
        kind: 'outdoor',
        tag: 'Hilltop temple',
        months: ALL_YEAR,
        source: NTB,
        reviewed: '2026-12-19',
      },
    ],
  },
  {
    key: 'chitwan-terai',
    name: 'Chitwan & the Terai',
    center: [27.5291, 84.3542],
    stayMatch: ['Chitwan', 'Sauraha', 'Rapti', 'Meghauli', 'Terai'],
    activities: [
      {
        slug: 'chitwan-national-park',
        title: 'Chitwan jeep safari & canoe',
        why: 'Lowland jungle for rhino, deer and birdlife — driest and best from October through March.',
        kind: 'outdoor',
        tag: 'Jeep safari',
        months: ALL_YEAR,
        source: { label: 'Chitwan National Park', url: 'https://www.dnpwc.gov.np/' },
        reviewed: '2026-12-01',
      },
      {
        slug: 'parsa-national-park',
        title: 'Parsa National Park safari',
        why: "Chitwan's quieter eastern neighbour — a calmer safari in the dry winter months.",
        kind: 'outdoor',
        tag: 'Quiet safari',
        months: ALL_YEAR,
        source: { label: 'Parsa National Park', url: 'https://www.dnpwc.gov.np/' },
        reviewed: '2026-12-01',
      },
      {
        slug: 'bishazari-tal',
        title: 'Birdwatching at Bishazari Tal',
        why: "A Ramsar wetland of oxbow lakes in Chitwan's buffer zone — best for birds on calm, dry winter mornings.",
        kind: 'outdoor',
        tag: 'Ramsar wetland',
        months: [10, 11, 12, 1, 2, 3],
        source: NTB,
        reviewed: '2026-12-19',
      },
      {
        slug: 'tharu-cultural-museum',
        title: 'Tharu Cultural Museum, Sauraha',
        why: "A small indoor museum of Tharu tools, dress and daily life — a dry stop between Chitwan's jungle activities.",
        kind: 'indoor',
        tag: 'Tharu culture',
        months: ALL_YEAR,
        source: NTB,
        reviewed: '2026-12-19',
      },
      {
        slug: 'devghat',
        title: 'Devghat river confluence',
        why: 'A sacred meeting of the Kali Gandaki and Trishuli near Narayangadh — quiet ghats and ashrams, busiest at mid-January Maghe Sankranti.',
        kind: 'outdoor',
        tag: 'River confluence',
        months: ALL_YEAR,
        source: NTB,
        reviewed: '2026-12-19',
      },
    ],
  },
]

export const DEFAULT_REGION_KEY = 'kathmandu-valley'

export function regionByKey(key: string): TodayRegion {
  return TODAY_REGIONS.find((r) => r.key === key) ?? TODAY_REGIONS[0]
}
