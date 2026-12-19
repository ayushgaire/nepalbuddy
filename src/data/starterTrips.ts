// Ready-made, self-guided itineraries.
//
// Honesty notes:
// - Every `stops` slug must exist in `destinations.ts` so the planner can render it.
// - Costs are ALWAYS indicative estimates, never quotes. Transport times are
//   approximate and change with road/weather/season — always say "confirm".
// - Festival-timed trips stay inspiration unless a date is sourced.
//
// The catalogue is deliberately small and growing. Do not pad it with
// placeholder trips to hit a number — add a route only when its stops are real
// destinations and its logistics have been checked.

export interface StarterDay {
  /** Destination slugs visited this day (must exist in destinations.ts). */
  stops: string[]
  /** Optional short label for the day, e.g. "Arrive in Ilam". */
  title?: string
  /** Where to base / stay this night. */
  base?: string
  /** Transport / transfer note for the day. */
  transfer?: string
}

export interface StarterTrip {
  id: string
  title: string
  region: string
  /** Image slug resolved via lib/images photo(). */
  photo: string
  /** One-line overview of the route. */
  summary?: string
  /** When the route works best (and when to avoid). */
  bestSeason?: string
  /** Indicative, non-binding budget line. Always labelled as indicative. */
  costNote?: string
  /** Things the traveller must book / arrange on their own. */
  arrangeYourself?: string[]
  days: StarterDay[]
}

export const starterTrips: StarterTrip[] = [
  {
    id: 'kathmandu-weekend',
    title: 'Kathmandu Valley weekend',
    region: 'Kathmandu Valley',
    photo: 'bhaktapur-durbar-square',
    days: [
      { stops: ['swayambhunath', 'kathmandu-durbar-square'] },
      { stops: ['bhaktapur-durbar-square'] },
    ],
  },
  {
    id: 'pokhara-slow',
    title: 'A slow stay in Pokhara',
    region: 'Pokhara',
    photo: 'phewa-lake',
    days: [
      { stops: ['pokhara', 'phewa-lake'] },
      { stops: ['sarangkot'] },
      { stops: ['begnas-lake'] },
    ],
  },
  {
    id: 'kathmandu-chitwan',
    title: 'From Kathmandu to Chitwan',
    region: 'Kathmandu & Chitwan',
    photo: 'chitwan-national-park',
    days: [
      { stops: ['boudhanath-stupa'] },
      { stops: [], transfer: 'Transfer from Kathmandu to the Chitwan area. Confirm pickup and timing with the operator.' },
      { stops: ['chitwan-national-park'] },
      { stops: [], transfer: 'Return to Kathmandu or continue onward. Confirm transport before booking.' },
    ],
  },
  {
    id: 'ilam-tea',
    title: 'Ilam tea country',
    region: 'Ilam (Koshi)',
    photo: 'kanyam',
    summary: 'Tea estates, misty ridges and a Kanchenjunga sunrise in Nepal’s far-eastern hills, flying in via Bhadrapur.',
    bestSeason: 'Oct–Nov and Mar–Apr for clear mountain views and green tea gardens. Skip the Jun–Sep monsoon haze.',
    costNote: 'Indicative only: roughly US$35–70 per day on the ground for a mid-range stay, local transport and meals, excluding the Kathmandu–Bhadrapur flights. Confirm current rates locally.',
    arrangeYourself: [
      'Kathmandu–Bhadrapur flights (both directions)',
      'Private jeep or shared vehicle from Bhadrapur to Ilam',
      'Accommodation in Ilam',
    ],
    days: [
      {
        stops: ['ilam'],
        title: 'Arrive in Ilam',
        base: 'Ilam bazaar',
        transfer: 'Fly Kathmandu → Bhadrapur (Chandragadhi, ~45 min, several daily), then jeep/shared vehicle to Ilam (~2.5–3 hr via Birtamod). Overland alternative: ~12–15 hr by road. Confirm the flight and vehicle the day before.',
      },
      {
        stops: ['kanyam', 'mai-pokhari'],
        title: 'Tea gardens & Mai Pokhari',
        base: 'Ilam bazaar',
        transfer: 'Day trips by local vehicle: the Kanyam tea estate (~30–45 min) and the forested lake at Mai Pokhari (~1.5 hr on a winding road).',
      },
      {
        stops: ['antu-danda'],
        title: 'Sunrise at Shree Antu',
        base: 'Ilam bazaar or Antu',
        transfer: 'Early start for the Shree Antu (Antu Danda) sunrise over Kanchenjunga (~2 hr drive), with tea-estate walks on the way back.',
      },
      {
        stops: [],
        title: 'Return',
        transfer: 'Drive back to Bhadrapur (~2.5–3 hr) for the Kathmandu flight. Reconfirm the departure time the day before.',
      },
    ],
  },
  {
    id: 'bardia-wildlife',
    title: 'Bardiya wildlife escape',
    region: 'Bardia (Lumbini Province)',
    photo: 'bardia-national-park',
    summary: 'Nepal’s quieter western safari park — tigers, wild elephants and Tharu culture on the Karnali plains.',
    bestSeason: 'Oct–Apr (clear and cooler); Mar–Apr gives the best grassland visibility. Avoid the Jun–Aug monsoon, when parts of the park can be inaccessible.',
    costNote: 'Indicative only: safari lodges around US$40–120 per day including a guide and park activities; park entry and guide fees are usually extra. Excludes flights. Confirm current rates with your lodge.',
    arrangeYourself: [
      'Kathmandu–Nepalgunj flights',
      'Lodge and guided-safari package in Thakurdwara',
      'National park entry permit (usually handled by your lodge)',
    ],
    days: [
      {
        stops: [],
        title: 'Fly west & transfer',
        base: 'Thakurdwara',
        transfer: 'Fly Kathmandu → Nepalgunj (~1 hr, several daily), then road transfer to Thakurdwara at the park edge (~2.5–3 hr). A daily direct Kathmandu → Thakurdwara tourist bus also runs (~12–16 hr). Confirm the transfer with your lodge.',
      },
      {
        stops: ['bardia-national-park'],
        title: 'Jungle day',
        base: 'Thakurdwara',
        transfer: 'Full-day jeep safari or guided jungle walk in Bardia National Park with a licensed guide, arranged through your lodge.',
      },
      {
        stops: [],
        title: 'River & grasslands',
        base: 'Thakurdwara',
        transfer: 'A second day in and around the park — the Karnali/Babai rivers and grasslands give the best chance for tiger and wild elephant. Gangetic-dolphin spotting on the Karnali is seasonal.',
      },
      {
        stops: [],
        title: 'Tharu village & return transfer',
        transfer: 'Morning Tharu village and culture walk, then road transfer back to Nepalgunj (~2.5–3 hr) for an afternoon flight, or overnight for a next-day departure.',
      },
      {
        stops: [],
        title: 'Fly to Kathmandu',
        transfer: 'Fly Nepalgunj → Kathmandu. Reconfirm the flight the day before.',
      },
    ],
  },
  {
    id: 'janakpur-mithila',
    title: 'Janakpur & Mithila art',
    region: 'Janakpur (Madhesh)',
    photo: 'janaki-mandir',
    summary: 'A short break in Nepal’s Mithila heartland: the Janaki Mandir pilgrimage temple and the bright folk art of the Terai.',
    bestSeason: 'Oct–Mar for comfortable Terai weather. Vivaha Panchami (around Nov–Dec) and Chhath fill the city, but those dates shift every year — check before planning a trip around a festival.',
    costNote: 'Indicative only: roughly US$25–50 per day on the ground for a comfortable stay, meals and local transport, excluding flights. Confirm locally.',
    arrangeYourself: [
      'Kathmandu–Janakpur flights',
      'Accommodation in Janakpur',
      'A local guide for Mithila art workshops (optional)',
    ],
    days: [
      {
        stops: ['janaki-mandir'],
        title: 'Arrive in Janakpur',
        base: 'Janakpur',
        transfer: 'Fly Kathmandu → Janakpur (~25–30 min, several daily). Afternoon at the marble Janaki Mandir dedicated to Sita, and the sacred ponds (sagar/kunda) around it.',
      },
      {
        stops: [],
        title: 'Mithila art & return',
        transfer: 'Morning among Janakpur’s Mithila (Madhubani) folk art — the Janakpur Women’s Development Centre and local workshops — then fly back to Kathmandu. The Jaynagar–Janakpur railway links the city to the Indian border for overland arrivals.',
      },
    ],
  },
  {
    id: 'lumbini-tansen',
    title: 'Lumbini & Tansen',
    region: 'Lumbini & Palpa (Lumbini Province)',
    photo: 'lumbini',
    summary: 'The Buddha’s birthplace and ancient Kapilavastu, paired with the Newari hill town of Tansen and its Kali Gandaki palace.',
    bestSeason: 'Oct–Mar. The Terai is hot Apr–Jun, and the Butwal–Palpa road is landslide-prone in the Jun–Sep monsoon — allow extra time in the rains.',
    costNote: 'Indicative only: roughly US$30–60 per day on the ground for mid-range stays, meals and local transport, excluding flights. Confirm locally.',
    arrangeYourself: [
      'Kathmandu–Bhairahawa flights',
      'A vehicle for the Lumbini–Tilaurakot day trip and the road up to Tansen',
      'Accommodation in Lumbini and Tansen',
    ],
    days: [
      {
        stops: ['lumbini'],
        title: 'Arrive at Lumbini',
        base: 'Lumbini',
        transfer: 'Fly Kathmandu → Bhairahawa (Gautam Buddha International, ~35 min), then ~30–40 min by road to Lumbini. Afternoon in the sacred garden around the Maya Devi Temple and the Ashoka Pillar.',
      },
      {
        stops: [],
        title: 'Monastic zone',
        base: 'Lumbini',
        transfer: 'A second day at Lumbini — cycle or take an e-rickshaw through the international monastic zone, the monasteries built by Buddhist nations along the central canal.',
      },
      {
        stops: ['tilaurakot'],
        title: 'Tilaurakot (ancient Kapilavastu)',
        base: 'Lumbini',
        transfer: 'Day trip west to Tilaurakot (~27 km), the archaeological site widely identified with Kapilavastu, where the Buddha spent his early life.',
      },
      {
        stops: ['tansen-palpa'],
        title: 'Up to Tansen',
        base: 'Tansen',
        transfer: 'Road to the hill town of Tansen via Butwal on the Siddhartha Highway (~2.5–3 hr; landslide-prone in rain). Explore the Newari bazaar and Tansen Durbar.',
      },
      {
        stops: ['rani-mahal'],
        title: 'Rani Mahal & return',
        transfer: 'Morning down to Rani Mahal, the riverside palace on the Kali Gandaki, then continue to Bhairahawa for the Kathmandu flight — or carry on up the Siddhartha Highway to Pokhara.',
      },
    ],
  },
]

export function getStarterTrip(id: string | null) {
  return starterTrips.find((trip) => trip.id === id)
}
