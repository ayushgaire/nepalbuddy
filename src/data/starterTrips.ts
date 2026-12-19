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
  {
    id: 'ghorepani-poon-hill-trek',
    title: 'Ghorepani, Poon Hill & Ghandruk',
    region: 'Annapurna (Gandaki)',
    photo: 'ghorepani-poon-hill',
    summary: 'Nepal’s best-loved short teahouse trek — rhododendron forest, Gurung villages and the Poon Hill sunrise over Dhaulagiri and Annapurna.',
    bestSeason: 'Oct–Nov and Mar–Apr for clear skies (spring adds the rhododendron bloom). Winter is cold but doable; the Jun–Sep monsoon brings cloud, mud and leeches.',
    costNote: 'Indicative only: budget roughly US$30–55 per day on the trail for teahouse lodging, meals and a guide/porter, excluding transport to Pokhara and permits. ACAP and TIMS fees are extra — confirm current rates. Costs are estimates, not quotes.',
    arrangeYourself: [
      'Transport Kathmandu ↔ Pokhara',
      'ACAP and TIMS trekking permits',
      'A guide and/or porter (recommended)',
      'Teahouse accommodation on the trail',
    ],
    days: [
      {
        stops: ['pokhara'],
        title: 'Pokhara',
        base: 'Pokhara',
        transfer: 'Fly or drive to Pokhara (flight ~25 min; tourist bus ~6–7 hr) and overnight lakeside. Arrange your ACAP permit and TIMS card here or in Kathmandu.',
      },
      {
        stops: [],
        title: 'Drive to Nayapul, trek to Ulleri',
        base: 'Ulleri / Tikhedhunga',
        transfer: 'Drive Pokhara → Nayapul (~2 hr), then trek via Birethanti (permit checkpoint) and the long stone staircase toward Ulleri. ~4–5 hr walking.',
      },
      {
        stops: ['ghorepani-poon-hill'],
        title: 'Climb to Ghorepani',
        base: 'Ghorepani',
        transfer: 'Climb through rhododendron forest to Ghorepani (~2,870 m). ~5–6 hr. Tomorrow’s pre-dawn start is the Poon Hill sunrise.',
      },
      {
        stops: [],
        title: 'Poon Hill sunrise → Tadapani',
        base: 'Tadapani',
        transfer: 'Pre-dawn climb to Poon Hill (3,210 m) for sunrise over Dhaulagiri and Annapurna, then trek on to Tadapani. ~6 hr.',
      },
      {
        stops: ['ghandruk'],
        title: 'Down to Ghandruk',
        base: 'Ghandruk',
        transfer: 'Descend through forest to the Gurung village of Ghandruk (~1,990 m), with Annapurna South and Machhapuchhre close above. ~3–4 hr.',
      },
      {
        stops: [],
        title: 'Trek out & return to Pokhara',
        transfer: 'Walk down to the road head and drive back to Pokhara (~2–3 hr in all). Onward flight or bus to Kathmandu as needed.',
      },
    ],
  },
  {
    id: 'jomsom-muktinath-mustang',
    title: 'Jomsom, Muktinath & Lower Mustang',
    region: 'Mustang (Gandaki)',
    photo: 'muktinath',
    summary: 'The windswept Kali Gandaki valley north of the Annapurnas — apple-orchard Marpha, medieval Kagbeni and the sacred temple of Muktinath.',
    bestSeason: 'Mar–Jun and Sep–Nov. Jomsom flights are morning-only and wind-dependent, so build in a buffer day. Winter is cold and snow can close the road.',
    costNote: 'Indicative only: budget roughly US$40–80 per day on the ground including lodging, meals, a guide and the valley jeeps, excluding the Pokhara–Jomsom flights and permits. Lower Mustang needs an ACAP permit; beyond Kagbeni, Upper Mustang needs a separate restricted-area permit via a registered agency. Confirm current fees.',
    arrangeYourself: [
      'Pokhara–Jomsom flights (or the Beni jeep alternative)',
      'ACAP permit (plus the restricted-area permit if going beyond Kagbeni)',
      'Jeep hire within the valley',
      'A guide (required for the restricted area)',
    ],
    days: [
      {
        stops: ['marpha'],
        title: 'Fly to Jomsom',
        base: 'Jomsom / Marpha',
        transfer: 'Fly Pokhara → Jomsom (~20 min, morning only, wind-dependent) — or jeep via Beni if flights are grounded. Visit the apple-orchard town of Marpha just south of Jomsom.',
      },
      {
        stops: ['kagbeni'],
        title: 'Up the Kali Gandaki to Kagbeni',
        base: 'Kagbeni',
        transfer: 'Jeep up the Kali Gandaki to the medieval village of Kagbeni (~2,800 m) — the checkpoint where the Upper Mustang restricted area begins.',
      },
      {
        stops: ['muktinath'],
        title: 'Muktinath Temple',
        base: 'Kagbeni or Jomsom',
        transfer: 'Continue up to Muktinath (~3,760 m), sacred to Hindus and Buddhists alike, with its 108 water spouts. Drop back to a lower village to sleep.',
      },
      {
        stops: [],
        title: 'Back down to Jomsom',
        base: 'Jomsom',
        transfer: 'Jeep back down the valley to Jomsom, with time for Dhumba Lake or the Thini villages.',
      },
      {
        stops: [],
        title: 'Fly to Pokhara',
        transfer: 'Morning flight Jomsom → Pokhara (weather permitting — keep a buffer day), then onward to Kathmandu as needed.',
      },
    ],
  },
  {
    id: 'everest-base-camp-trek',
    title: 'Everest Base Camp trek',
    region: 'Khumbu (Koshi)',
    photo: 'everest-base-camp',
    summary: 'The classic trek to the foot of the world’s highest mountain — Namche Bazaar, Tengboche monastery and the Khumbu glacier to Everest Base Camp and Kala Patthar.',
    bestSeason: 'Oct–Nov (clearest) and Mar–May. Avoid the Jun–Sep monsoon and deep winter. This is serious high-altitude trekking — proper acclimatization is essential and altitude sickness can be life-threatening.',
    costNote: 'Indicative only: guided packages commonly run from several hundred to US$1,500+ per person depending on service and whether flights are included; on the trail, budget roughly US$40–90 per day for lodging and meals. Park and local permits are extra. Costs are estimates, not quotes — confirm with your operator.',
    arrangeYourself: [
      'Kathmandu–Lukla flights (often via Ramechhap/Manthali in peak season) with buffer days',
      'A licensed guide (required in this region) and a porter',
      'Sagarmatha National Park entry and the Khumbu Pasang Lhamu local permit',
      'Travel insurance covering high-altitude trekking and helicopter evacuation',
    ],
    days: [
      {
        stops: [],
        title: 'Fly to Lukla, trek to Phakding',
        base: 'Phakding',
        transfer: 'Fly Kathmandu → Lukla (~30 min). In peak seasons (Mar–May, Sep–Nov) the flight usually shifts to Ramechhap/Manthali, a 3.5–5 hr drive from Kathmandu — confirm which applies. Trek down to Phakding. Lukla flights are often weather-delayed; keep buffer days.',
      },
      {
        stops: [],
        title: 'Trek to Namche Bazaar',
        base: 'Namche Bazaar',
        transfer: 'Trek up the Dudh Koshi to Namche Bazaar (~3,440 m), the Sherpa hub, entering Sagarmatha National Park (permit checked) on the way.',
      },
      {
        stops: ['khumjung'],
        title: 'Acclimatization day',
        base: 'Namche Bazaar',
        transfer: 'A vital acclimatization day — hike toward the Everest View Hotel and the Sherpa village of Khumjung, then sleep low back in Namche. Do not skip acclimatization.',
      },
      {
        stops: [],
        title: 'Trek to Tengboche',
        base: 'Tengboche',
        transfer: 'Trek to Tengboche (~3,860 m) and its famous monastery, with the first close views of Ama Dablam.',
      },
      {
        stops: [],
        title: 'Trek to Dingboche',
        base: 'Dingboche',
        transfer: 'Climb to Dingboche (~4,410 m), above the treeline.',
      },
      {
        stops: [],
        title: 'Acclimatization day',
        base: 'Dingboche',
        transfer: 'A second acclimatization day — a short climb then rest. Watch for altitude symptoms and descend if they worsen.',
      },
      {
        stops: [],
        title: 'Trek to Lobuche',
        base: 'Lobuche',
        transfer: 'Trek to Lobuche (~4,940 m), passing the memorials above Thukla.',
      },
      {
        stops: ['everest-base-camp'],
        title: 'Gorak Shep & Everest Base Camp',
        base: 'Gorak Shep',
        transfer: 'Trek to Gorak Shep, then on to Everest Base Camp (~5,364 m) and back — a long, high day.',
      },
      {
        stops: [],
        title: 'Kala Patthar & descend',
        base: 'Pheriche / Pangboche',
        transfer: 'Pre-dawn climb to Kala Patthar (~5,545 m) for the classic Everest view, then begin the long descent.',
      },
      {
        stops: [],
        title: 'Descend to Namche',
        base: 'Namche Bazaar',
        transfer: 'Long descent back down to Namche Bazaar.',
      },
      {
        stops: [],
        title: 'Trek to Lukla',
        base: 'Lukla',
        transfer: 'Final trekking day down to Lukla.',
      },
      {
        stops: [],
        title: 'Fly to Kathmandu',
        transfer: 'Fly Lukla → Kathmandu (or Ramechhap plus a drive). Keep spare days in Kathmandu in case weather delays the flight.',
      },
    ],
  },
  {
    id: 'kathmandu-valley-heritage',
    title: 'Kathmandu Valley heritage loop',
    region: 'Kathmandu Valley (Bagmati)',
    photo: 'bhaktapur-durbar-square',
    summary: 'A slower loop through the valley’s living Newar heritage — Patan and Bhaktapur, the old towns of Panauti and Dhulikhel, Namobuddha monastery and a Himalayan sunrise at Nagarkot.',
    bestSeason: 'Year-round, but Oct–Apr gives the clearest mountain views from Nagarkot. The Jun–Sep monsoon is green but often cloudy.',
    costNote: 'Indicative only: budget roughly US$30–70 per day including a comfortable stay, meals and a car with driver, excluding monument entry fees (Patan and Bhaktapur Durbar Squares charge foreign-visitor tickets). Costs are estimates — confirm locally.',
    arrangeYourself: [
      'A car with driver (or local buses) for the valley loop',
      'Accommodation in Kathmandu, Bhaktapur or on the Dhulikhel/Nagarkot ridge',
      'Durbar Square entry tickets',
    ],
    days: [
      {
        stops: ['patan-durbar-square'],
        title: 'Patan',
        base: 'Kathmandu',
        transfer: 'Start in Patan (Lalitpur) — its Durbar Square, the Patan Museum and the Newar courtyards and metalwork workshops.',
      },
      {
        stops: ['bhaktapur-durbar-square'],
        title: 'Bhaktapur',
        base: 'Bhaktapur or Nagarkot',
        transfer: 'Drive east to Bhaktapur (~13 km) for a full day in its Durbar Square, Pottery Square and temple-lined lanes — the best-preserved of the valley’s old cities.',
      },
      {
        stops: ['panauti', 'namobuddha', 'dhulikhel'],
        title: 'Panauti, Namobuddha & Dhulikhel',
        base: 'Dhulikhel',
        transfer: 'On to the quiet Newar town of Panauti, up to the hilltop monastery of Namobuddha, ending at the ridge town of Dhulikhel (~30 km from Kathmandu).',
      },
      {
        stops: ['nagarkot'],
        title: 'Nagarkot sunrise & return',
        transfer: 'Early to Nagarkot for the Himalayan sunrise panorama, then return to Kathmandu. A ridge trail links Dhulikhel and Nagarkot for those with time.',
      },
    ],
  },
  {
    id: 'rara-lake-trek',
    title: 'Rara Lake, Nepal’s largest',
    region: 'Mugu (Karnali)',
    photo: 'rara-lake',
    summary: 'A remote-feeling trip to the deep-blue Rara Lake high in Karnali, reached by a mountain flight and a short walk through forest and meadow.',
    bestSeason: 'Mar–May and Sep–Nov for clear skies and open trails. Avoid the Jun–Aug monsoon (muddy trails, flight disruption) and deep winter snow.',
    costNote: 'Indicative only: budget roughly US$60–110 per day on the ground including a guide, basic lodge/camp, meals and local transport, excluding the Kathmandu–Nepalgunj–Talcha flights. Build in buffer days and confirm current rates.',
    arrangeYourself: [
      'Kathmandu–Nepalgunj and Nepalgunj–Talcha flights (weather-dependent — keep buffer days)',
      'Trekking guide and basic lodge or camping at the lake',
      'Rara National Park entry permit',
    ],
    days: [
      {
        stops: [],
        title: 'Fly to Nepalgunj',
        base: 'Nepalgunj',
        transfer: 'Fly Kathmandu → Nepalgunj (~1 hr, several daily) and overnight — Nepalgunj is the staging point for the far-west mountain flights the next morning.',
      },
      {
        stops: ['rara-lake'],
        title: 'Fly to Talcha, walk to Rara',
        base: 'Rara lakeside (Murma)',
        transfer: 'Early mountain flight Nepalgunj → Talcha (~45–50 min; often delayed or cancelled in cloud), then a 2–3 hr walk through forest and meadow to the lake. Jumla is an alternative entry with a 2–3 day trek-in for those with more time.',
      },
      {
        stops: [],
        title: 'A day at the lake',
        base: 'Rara lakeside (Murma)',
        transfer: 'Circuit walk around Rara, Nepal’s largest lake, and up to the Murma Top viewpoint for the full sweep of water and snow peaks.',
      },
      {
        stops: [],
        title: 'Walk out & fly to Nepalgunj',
        base: 'Nepalgunj',
        transfer: 'Walk back to Talcha for the flight to Nepalgunj. Keep this day flexible — a weather hold here is common, which is why the buffer matters.',
      },
      {
        stops: [],
        title: 'Fly to Kathmandu',
        transfer: 'Fly Nepalgunj → Kathmandu. Reconfirm the flight the day before.',
      },
    ],
  },
  {
    id: 'khaptad-plateau',
    title: 'Khaptad plateau',
    region: 'Khaptad (Sudurpashchim)',
    photo: 'khaptad',
    summary: 'The rolling meadows and forest of the far-west’s sacred plateau — a quiet trek to the Khaptad Baba ashram and open grasslands, well off the usual trail.',
    bestSeason: 'Mar–May (meadows in bloom) and Oct–Nov. Skip the Jun–Sep monsoon and Dec–Feb, when the plateau can be under snow.',
    costNote: 'Indicative only: budget roughly US$50–90 per day on the ground including a guide/porter, camping or basic lodge, meals and the jeep legs, excluding the Kathmandu–Dhangadhi flights. Confirm current rates.',
    arrangeYourself: [
      'Kathmandu–Dhangadhi flights',
      'Jeep: Dhangadhi → Silgadhi (Doti) → Jhigrana gate',
      'Trekking guide/porter and camping or basic lodge on the plateau',
      'Khaptad National Park entry permit',
    ],
    days: [
      {
        stops: [],
        title: 'Fly to Dhangadhi',
        base: 'Dhangadhi',
        transfer: 'Fly Kathmandu → Dhangadhi (~1 hr) and overnight in the Terai town before the long drive up into the hills.',
      },
      {
        stops: [],
        title: 'Drive to Silgadhi',
        base: 'Silgadhi / Jhigrana',
        transfer: 'Jeep Dhangadhi → Silgadhi (Doti), ~7–8 hr on mountain road, then on toward the Jhigrana trailhead (~1 hr). Overnight near the gate.',
      },
      {
        stops: ['khaptad'],
        title: 'Trek up to the plateau',
        base: 'Khaptad HQ (basic lodge/camp)',
        transfer: 'Trek from the Jhigrana/Darugaun gate up to the Khaptad plateau and park headquarters (~5 hr; longer on some routes). Confirm the route and time with the park office.',
      },
      {
        stops: [],
        title: 'Explore the patans',
        base: 'Khaptad HQ (basic lodge/camp)',
        transfer: 'A day on the plateau — the open patans (meadows), the Khaptad Baba ashram, Tribeni and Sahasralinga.',
      },
      {
        stops: [],
        title: 'Trek down & drive back',
        base: 'Silgadhi or Dhangadhi',
        transfer: 'Trek back to the trailhead and drive toward Silgadhi/Dhangadhi. Allow a generous buffer on the road.',
      },
      {
        stops: [],
        title: 'Fly to Kathmandu',
        transfer: 'Fly Dhangadhi → Kathmandu. Reconfirm the flight the day before.',
      },
    ],
  },
  {
    id: 'shuklaphanta-far-west',
    title: 'Shuklaphanta & the far-west Terai',
    region: 'Kanchanpur (Sudurpashchim)',
    photo: 'shuklaphanta',
    summary: 'Nepal’s far-western grassland park — vast open phantas famous for swamp-deer herds and rich birdlife — paired with the riverside gardens of Tikapur.',
    bestSeason: 'Roughly mid-Feb–Jun and Sep–Dec. Avoid the monsoon. Access note: flood damage to safari tracks was reported in 2024–25 — confirm the park is open with the park office / DNPWC before you plan.',
    costNote: 'Indicative only: budget roughly US$40–90 per day on the ground including a guide and park activities, meals and local transport, excluding flights and park fees. Confirm current rates and park status.',
    arrangeYourself: [
      'Kathmandu–Dhangadhi flights (schedule varies — confirm current frequency)',
      'Vehicle from Dhangadhi to the park and back, via Tikapur',
      'Lodge near the park and a licensed safari guide',
      'National park entry permit',
    ],
    days: [
      {
        stops: ['shuklaphanta'],
        title: 'Fly west to the park',
        base: 'Mahendranagar / near the park',
        transfer: 'Fly Kathmandu → Dhangadhi (~1 hr 10; confirm the current schedule), then drive to Shuklaphanta near Mahendranagar (~1–3 hr). Afternoon orientation at the park edge.',
      },
      {
        stops: [],
        title: 'Safari day',
        base: 'Mahendranagar / near the park',
        transfer: 'Jeep safari or jungle walk across the great phanta grassland — the park’s famous swamp-deer herds and birdlife — with a licensed guide arranged through your lodge.',
      },
      {
        stops: ['tikapur'],
        title: 'Tikapur & back to Dhangadhi',
        base: 'Dhangadhi',
        transfer: 'Drive back east, stopping at the riverside Tikapur Park (Kailali) gardens, then overnight in Dhangadhi.',
      },
      {
        stops: [],
        title: 'Fly to Kathmandu',
        transfer: 'Fly Dhangadhi → Kathmandu. Reconfirm the flight the day before.',
      },
    ],
  },
  {
    id: 'langtang-valley-trek',
    title: 'Langtang Valley trek',
    region: 'Langtang (Bagmati)',
    photo: 'langtang-valley',
    summary: 'The closest big-mountain valley to Kathmandu — a forested climb to the glaciers and monastery of Kyanjin Gompa, reached by road without a flight.',
    bestSeason: 'Oct–Nov and Mar–May. Avoid the Jun–Sep monsoon and the deep winter snow on the upper valley.',
    costNote: 'Indicative only: budget roughly US$30–60 per day on the trail for teahouse lodging, meals and a guide/porter, excluding transport and permits. Langtang National Park entry and TIMS are extra — confirm current fees. Estimates, not quotes.',
    arrangeYourself: [
      'Kathmandu ↔ Syabrubesi transport (jeep or bus)',
      'Langtang National Park permit and TIMS card',
      'A guide and/or porter (recommended)',
      'Teahouse accommodation on the trail',
    ],
    days: [
      {
        stops: [],
        title: 'Drive to Syabrubesi',
        base: 'Syabrubesi',
        transfer: 'Drive Kathmandu → Syabrubesi (~7–8 hr) on the Pasang Lhamu highway. Overnight at the trailhead (~1,470 m).',
      },
      {
        stops: [],
        title: 'Trek to Lama Hotel',
        base: 'Lama Hotel',
        transfer: 'Climb through forest along the Langtang Khola to Lama Hotel. ~6 hr.',
      },
      {
        stops: ['langtang-valley'],
        title: 'Trek to Langtang village',
        base: 'Langtang village',
        transfer: 'Continue to Langtang village (~3,430 m). The original village was destroyed by a landslide in the April 2015 earthquake and has since been rebuilt uphill. ~6 hr.',
      },
      {
        stops: [],
        title: 'Trek to Kyanjin Gompa',
        base: 'Kyanjin Gompa',
        transfer: 'A shorter day up to Kyanjin Gompa (~3,870 m), the valley’s monastery and cheese factory, beneath the Langtang Lirung peaks.',
      },
      {
        stops: [],
        title: 'Acclimatization & viewpoint',
        base: 'Kyanjin Gompa',
        transfer: 'Acclimatize with a morning climb to Kyanjin Ri or Tserko Ri for the glacier panorama, then rest.',
      },
      {
        stops: [],
        title: 'Descend to Lama Hotel',
        base: 'Lama Hotel',
        transfer: 'Long descent back down the valley to Lama Hotel.',
      },
      {
        stops: [],
        title: 'Trek out & drive to Kathmandu',
        transfer: 'Trek down to Syabrubesi and drive back to Kathmandu (~7–8 hr).',
      },
    ],
  },
  {
    id: 'annapurna-base-camp-trek',
    title: 'Annapurna Base Camp trek',
    region: 'Annapurna (Gandaki)',
    photo: 'annapurna-base-camp',
    summary: 'Into the Annapurna Sanctuary — Gurung villages, bamboo forest and a glacial amphitheatre of peaks at the 4,130 m base camp, with a hot-spring soak on the way out.',
    bestSeason: 'Oct–Nov and Mar–Apr. Avoid the Jun–Sep monsoon (cloud, leeches and avalanche risk in the upper gorge) and heavy winter snow.',
    costNote: 'Indicative only: budget roughly US$30–55 per day on the trail for teahouse lodging, meals and a guide/porter, excluding transport to Pokhara and permits (ACAP + TIMS). Estimates, not quotes.',
    arrangeYourself: [
      'Transport Kathmandu ↔ Pokhara',
      'ACAP permit and TIMS card',
      'A guide and/or porter (recommended)',
      'Teahouse accommodation on the trail',
    ],
    days: [
      {
        stops: ['pokhara'],
        title: 'Pokhara',
        base: 'Pokhara',
        transfer: 'Fly or drive to Pokhara and overnight lakeside. Arrange your ACAP permit and TIMS card.',
      },
      {
        stops: ['ghandruk'],
        title: 'Drive to the trailhead, trek to Ghandruk',
        base: 'Ghandruk',
        transfer: 'Drive to the Nayapul/Kimche road head (~2 hr) and trek up to the Gurung village of Ghandruk (~1,990 m).',
      },
      {
        stops: [],
        title: 'Trek to Chhomrong',
        base: 'Chhomrong',
        transfer: 'Trek via Kimrong to Chhomrong (~2,170 m), the gateway village into the Annapurna Sanctuary.',
      },
      {
        stops: [],
        title: 'Trek to Dovan / Bamboo',
        base: 'Dovan',
        transfer: 'Descend to the river and climb through bamboo forest into the sanctuary gorge.',
      },
      {
        stops: ['annapurna-base-camp'],
        title: 'Up to Annapurna Base Camp',
        base: 'Annapurna Base Camp',
        transfer: 'Climb via Deurali and Machhapuchhre Base Camp to Annapurna Base Camp (~4,130 m), ringed by the Annapurna massif. Watch for altitude, and for avalanche-prone sections in poor weather.',
      },
      {
        stops: [],
        title: 'Descend to Bamboo',
        base: 'Bamboo',
        transfer: 'Early views, then a long descent back out of the sanctuary.',
      },
      {
        stops: [],
        title: 'Trek to Jhinu hot springs',
        base: 'Jhinu Danda',
        transfer: 'Trek to Jhinu Danda for a soak in the riverside hot springs.',
      },
      {
        stops: [],
        title: 'Trek out & return to Pokhara',
        transfer: 'Walk to the road head and drive back to Pokhara (~2–3 hr).',
      },
    ],
  },
  {
    id: 'manaslu-circuit-trek',
    title: 'Manaslu Circuit trek',
    region: 'Manaslu / Gorkha (Gandaki)',
    photo: 'manaslu-circuit',
    summary: 'A remote teahouse circuit around the world’s eighth-highest mountain, crossing the Larkya La at 5,106 m — a restricted-area trek through Tibetan-influenced villages.',
    bestSeason: 'Sep–Nov and Mar–May. The Larkya La can be snowbound outside these windows. This is a high, remote trek — acclimatization is essential.',
    costNote: 'Indicative only: guided packages commonly run from several hundred to US$1,200+ per person depending on service; on the trail budget roughly US$30–60 per day. Restricted-area and conservation permits are extra. Estimates, not quotes — confirm with your agency.',
    arrangeYourself: [
      'A registered trekking agency — the Manaslu Restricted Area Permit (RAP), MCAP and ACAP must be arranged through one, and a licensed guide is mandatory',
      'Kathmandu ↔ trailhead transport (jeep)',
      'Teahouse accommodation on the trail',
      'Travel insurance covering high-altitude trekking and helicopter evacuation',
    ],
    days: [
      {
        stops: [],
        title: 'Drive to Machha Khola',
        base: 'Machha Khola',
        transfer: 'Drive Kathmandu → Soti Khola / Machha Khola (~8–9 hr) via Arughat in Gorkha. Overnight at the trailhead.',
      },
      {
        stops: [],
        title: 'Trek to Jagat',
        base: 'Jagat',
        transfer: 'Trek up the Budhi Gandaki to Jagat, where the restricted-area permit is checked.',
      },
      {
        stops: ['manaslu-circuit'],
        title: 'Into the Manaslu restricted area',
        base: 'Deng',
        transfer: 'Enter the restricted Manaslu Conservation Area beyond Jagat, trekking to Deng as the valley narrows below the peaks.',
      },
      {
        stops: [],
        title: 'Trek to Namrung',
        base: 'Namrung',
        transfer: 'Climb into increasingly Tibetan-influenced country toward Namrung.',
      },
      {
        stops: [],
        title: 'Trek to Lho',
        base: 'Lho',
        transfer: 'Trek to Lho with its gompa and the first big views of Manaslu (8,163 m).',
      },
      {
        stops: [],
        title: 'Trek to Samagaun',
        base: 'Samagaun',
        transfer: 'Reach Samagaun (~3,530 m) beneath Manaslu.',
      },
      {
        stops: [],
        title: 'Acclimatization at Samagaun',
        base: 'Samagaun',
        transfer: 'Vital acclimatization day — a side hike to Manaslu Base Camp or Birendra Lake, then rest.',
      },
      {
        stops: [],
        title: 'Trek to Samdo',
        base: 'Samdo',
        transfer: 'Short day up to the Tibetan trading village of Samdo (~3,860 m).',
      },
      {
        stops: [],
        title: 'Trek to Dharamsala',
        base: 'Dharamsala (Larkya Phedi)',
        transfer: 'Climb to Dharamsala / Larkya Phedi (~4,460 m), the high camp below the pass.',
      },
      {
        stops: [],
        title: 'Cross Larkya La to Bimthang',
        base: 'Bimthang',
        transfer: 'Long, early high-pass day over Larkya La (~5,106 m) and down to Bimthang. Snow can close the pass — keep buffer days.',
      },
      {
        stops: [],
        title: 'Descend to Dharapani',
        base: 'Dharapani',
        transfer: 'Descend through forest to Tilije and join the Annapurna Circuit road at Dharapani.',
      },
      {
        stops: [],
        title: 'Drive out to Kathmandu',
        transfer: 'Jeep from Dharapani to Besisahar, then drive to Kathmandu (or Pokhara). A long road day.',
      },
    ],
  },
  {
    id: 'gorkha-manakamana-bandipur',
    title: 'Gorkha, Manakamana & Bandipur',
    region: 'Central hills (Gandaki)',
    photo: 'bandipur',
    summary: 'A heritage road trip through the central hills between Kathmandu and Pokhara — the Manakamana cable-car temple, the fortress-palace of Gorkha, and the car-free Newari town of Bandipur.',
    bestSeason: 'Year-round; Oct–Apr gives the clearest hill and mountain views. The Jun–Sep monsoon is green but hazy.',
    costNote: 'Indicative only: budget roughly US$30–70 per day including a car with driver, a comfortable stay and meals, excluding the Manakamana cable-car fare and temple donations. Estimates — confirm locally.',
    arrangeYourself: [
      'A car with driver (or Prithvi Highway buses)',
      'Manakamana cable-car tickets',
      'Accommodation in Gorkha and Bandipur',
    ],
    days: [
      {
        stops: ['manakamana-temple'],
        title: 'Manakamana by cable car',
        base: 'Gorkha or Kurintar',
        transfer: 'Drive Kathmandu → Kurintar (~4 hr) on the Prithvi Highway and ride the Manakamana cable car (~10 min) to the hilltop temple of the wish-granting goddess.',
      },
      {
        stops: ['gorkha'],
        title: 'Gorkha Durbar',
        base: 'Gorkha',
        transfer: 'Continue to Gorkha and climb to the hilltop Gorkha Durbar — the fortress-palace where the unification of Nepal began under Prithvi Narayan Shah.',
      },
      {
        stops: ['bandipur'],
        title: 'Bandipur',
        base: 'Bandipur',
        transfer: 'Drive to the Dumre junction and up to Bandipur (~8 km uphill), a preserved Newari hill town with a car-free bazaar and Himalayan views.',
      },
      {
        stops: [],
        title: 'On to Pokhara or Kathmandu',
        transfer: 'From Bandipur, continue west to Pokhara (~2–3 hr) or back east to Kathmandu (~4–5 hr).',
      },
    ],
  },
  {
    id: 'gosaikunda-helambu-trek',
    title: 'Gosaikunda & Helambu',
    region: 'Langtang (Bagmati)',
    photo: 'gosaikunda',
    summary: 'A sacred-lake crossing close to Kathmandu — forest to the alpine lakes of Gosaikunda, over the Laurebina La and down into the Hyolmo villages of Helambu.',
    bestSeason: 'Oct–Nov and Mar–May. The Laurebina La can be snowbound in winter and treacherous in the Jun–Sep monsoon. Acclimatize before the pass.',
    costNote: 'Indicative only: budget roughly US$30–55 per day on the trail for teahouse lodging, meals and a guide/porter, excluding transport and permits. Langtang National Park (plus a Shivapuri Nagarjun permit for the Helambu exit) are extra — confirm current fees. Estimates, not quotes.',
    arrangeYourself: [
      'Kathmandu ↔ trailhead transport (jeep or bus)',
      'Langtang National Park permit (plus Shivapuri Nagarjun for the Sundarijal exit)',
      'A guide and/or porter (recommended)',
      'Teahouse accommodation on the trail',
    ],
    days: [
      {
        stops: [],
        title: 'Drive to Dhunche',
        base: 'Dhunche',
        transfer: 'Drive Kathmandu → Dhunche (~7 hr) into Rasuwa. Overnight at the roadhead (~1,960 m). Arrange your Langtang National Park permit.',
      },
      {
        stops: [],
        title: 'Trek to Sing Gompa',
        base: 'Sing Gompa (Chandanbari)',
        transfer: 'Climb through forest to Sing Gompa / Chandanbari (~3,330 m), with its small cheese factory.',
      },
      {
        stops: ['gosaikunda'],
        title: 'Up to Gosaikunda',
        base: 'Gosaikunda',
        transfer: 'Trek to the sacred alpine lakes of Gosaikunda (~4,380 m). Go slowly — this is a big altitude day.',
      },
      {
        stops: [],
        title: 'Cross the Laurebina La to Ghopte',
        base: 'Ghopte',
        transfer: 'Cross the Laurebina La (~4,610 m), the trek’s high point, and descend to Ghopte. A long, high day — snow can close the pass.',
      },
      {
        stops: ['helambu'],
        title: 'Into Helambu',
        base: 'Melamchi Gaon / Tarkeghyang',
        transfer: 'Descend into the Helambu valley and its Hyolmo villages — Melamchi Gaon and Tarkeghyang.',
      },
      {
        stops: [],
        title: 'Trek through Helambu',
        base: 'Chisapani',
        transfer: 'Walk the ridge trails of Helambu toward Chisapani, on the edge of Shivapuri Nagarjun National Park (separate permit).',
      },
      {
        stops: [],
        title: 'Trek out to Sundarijal & return',
        transfer: 'Descend through Shivapuri to Sundarijal and drive back into Kathmandu (~1 hr).',
      },
    ],
  },
  {
    id: 'annapurna-circuit-trek',
    title: 'Annapurna Circuit trek',
    region: 'Annapurna (Gandaki)',
    photo: 'annapurna-circuit',
    summary: 'The classic Himalayan circuit — from green lower valleys up through Manang to the Thorong La at 5,416 m, then down the Kali Gandaki past Muktinath and Marpha.',
    bestSeason: 'Oct–Nov and Mar–Apr. The Thorong La is dangerous in winter snow and the monsoon. This is high-altitude trekking — the Manang acclimatization day is essential.',
    costNote: 'Indicative only: budget roughly US$30–60 per day on the trail for teahouse lodging, meals and a guide/porter, excluding transport, the Jomsom flight and permits (ACAP + TIMS). Estimates, not quotes.',
    arrangeYourself: [
      'Kathmandu ↔ Besisahar transport and the valley jeeps',
      'ACAP permit and TIMS card',
      'A guide and/or porter (recommended)',
      'Travel insurance covering high-altitude trekking',
    ],
    days: [
      {
        stops: ['annapurna-circuit'],
        title: 'Drive to Besisahar, jeep to Chame',
        base: 'Chame',
        transfer: 'Drive Kathmandu → Besisahar, then jeep up the rough road to Chame (~2,670 m), the Manang district headquarters. Arrange your ACAP permit and TIMS card.',
      },
      {
        stops: [],
        title: 'Trek to Upper Pisang',
        base: 'Upper Pisang',
        transfer: 'Trek through pine forest and past the Paungda Danda rock face to Upper Pisang (~3,300 m).',
      },
      {
        stops: [],
        title: 'Trek to Manang',
        base: 'Manang',
        transfer: 'Take the high route via Ghyaru and Ngawal for the best Annapurna views, then down to Manang (~3,540 m).',
      },
      {
        stops: [],
        title: 'Acclimatization at Manang',
        base: 'Manang',
        transfer: 'A vital rest day — a side hike to Ice Lake or the Gangapurna viewpoint, then sleep low. Do not skip this.',
      },
      {
        stops: [],
        title: 'Trek to Yak Kharka',
        base: 'Yak Kharka',
        transfer: 'Climb above the treeline to Yak Kharka (~4,050 m).',
      },
      {
        stops: [],
        title: 'Trek to Thorong High Camp',
        base: 'Thorong High Camp',
        transfer: 'Short, steep day to Thorong Phedi or High Camp (~4,850 m), the last stop before the pass.',
      },
      {
        stops: ['muktinath'],
        title: 'Cross Thorong La to Muktinath',
        base: 'Muktinath',
        transfer: 'Pre-dawn crossing of the Thorong La (~5,416 m), the trek’s high point, then a long descent to the temple town of Muktinath (~3,800 m). A hard, high day.',
      },
      {
        stops: ['marpha'],
        title: 'Down the Kali Gandaki to Marpha',
        base: 'Marpha',
        transfer: 'Drop into the Kali Gandaki valley via Kagbeni to the apple-orchard town of Marpha. (The Jomsom road carries jeeps now — it is dusty.)',
      },
      {
        stops: [],
        title: 'Fly or drive out from Jomsom',
        transfer: 'From Jomsom, fly to Pokhara (~20 min, morning only) or take the jeep road out. Onward to Kathmandu as needed.',
      },
    ],
  },
  {
    id: 'mardi-himal-trek',
    title: 'Mardi Himal trek',
    region: 'Annapurna (Gandaki)',
    photo: 'mardi-himal',
    summary: 'A short, steep ridge trek under the fishtail peak of Machhapuchhre — forest camps rising to the Mardi Himal viewpoint at 4,200 m, close to Pokhara.',
    bestSeason: 'Oct–Nov and Mar–Apr for clear mountain views. The upper ridge is cold and can hold snow in winter; the monsoon brings cloud and leeches.',
    costNote: 'Indicative only: budget roughly US$30–50 per day on the trail for teahouse lodging, meals and a guide/porter, excluding transport to Pokhara and permits (ACAP + TIMS). Estimates, not quotes.',
    arrangeYourself: [
      'Transport Kathmandu ↔ Pokhara and the Kande/Siding jeeps',
      'ACAP permit and TIMS card',
      'A guide and/or porter (recommended)',
      'Teahouse accommodation on the trail',
    ],
    days: [
      {
        stops: ['pokhara'],
        title: 'Pokhara',
        base: 'Pokhara',
        transfer: 'Fly or drive to Pokhara and overnight lakeside. Arrange your ACAP permit and TIMS card.',
      },
      {
        stops: ['dhampus-australian-camp'],
        title: 'Drive to Kande, trek to Australian Camp',
        base: 'Australian Camp / Forest Camp',
        transfer: 'Drive Pokhara → Kande (~1 hr) and climb through forest to Australian Camp, then on via Pothana and Deurali toward Forest Camp.',
      },
      {
        stops: [],
        title: 'Trek to High Camp',
        base: 'High Camp',
        transfer: 'Climb the forested ridge via Low Camp to High Camp (~3,580 m), with the mountains opening up ahead.',
      },
      {
        stops: ['mardi-himal'],
        title: 'Mardi Himal viewpoint & down',
        base: 'Low Camp / Siding',
        transfer: 'Pre-dawn climb to the Mardi Himal viewpoint (~4,200 m) under Machhapuchhre, then descend to a lower camp.',
      },
      {
        stops: [],
        title: 'Trek out & return to Pokhara',
        transfer: 'Walk down to the road head (Siding or Kande) and drive back to Pokhara (~1–2 hr).',
      },
    ],
  },
  {
    id: 'gokyo-lakes-trek',
    title: 'Gokyo Lakes trek',
    region: 'Khumbu (Koshi)',
    photo: 'gokyo-lakes',
    summary: 'The quieter Everest-region trek — up the glacial Gokyo valley to its turquoise lakes and the summit of Gokyo Ri, with a four-8,000m-peak panorama.',
    bestSeason: 'Oct–Nov (clearest) and Mar–May. Avoid the monsoon and deep winter. This is high-altitude trekking — acclimatization is essential and altitude sickness can be serious.',
    costNote: 'Indicative only: guided packages commonly run from several hundred to US$1,400+ per person depending on service and whether flights are included; on the trail budget roughly US$40–90 per day. Park and local permits are extra. Estimates, not quotes — confirm with your operator.',
    arrangeYourself: [
      'Kathmandu–Lukla flights (often via Ramechhap/Manthali in peak season) with buffer days',
      'A licensed guide (required in this region) and a porter',
      'Sagarmatha National Park entry and the Khumbu Pasang Lhamu local permit',
      'Travel insurance covering high-altitude trekking and helicopter evacuation',
    ],
    days: [
      {
        stops: [],
        title: 'Fly to Lukla, trek to Phakding',
        base: 'Phakding',
        transfer: 'Fly Kathmandu → Lukla (~30 min; often via Ramechhap/Manthali in peak season — confirm). Trek to Phakding. Keep buffer days for weather.',
      },
      {
        stops: [],
        title: 'Trek to Namche Bazaar',
        base: 'Namche Bazaar',
        transfer: 'Trek up the Dudh Koshi into Sagarmatha National Park to Namche Bazaar (~3,440 m).',
      },
      {
        stops: ['khumjung'],
        title: 'Acclimatization day',
        base: 'Namche Bazaar',
        transfer: 'Acclimatization hike toward the Everest View Hotel and Khumjung, then sleep low. Do not skip acclimatization.',
      },
      {
        stops: [],
        title: 'Trek to Dole',
        base: 'Dole',
        transfer: 'Branch off the Everest trail up the Gokyo valley to Dole (~4,040 m).',
      },
      {
        stops: [],
        title: 'Trek to Machhermo',
        base: 'Machhermo',
        transfer: 'Short day to Machhermo (~4,470 m) to keep the altitude gain gentle.',
      },
      {
        stops: ['gokyo-lakes'],
        title: 'Trek to Gokyo',
        base: 'Gokyo',
        transfer: 'Trek past the first lakes to Gokyo (~4,790 m), beside the third and largest lake under the Ngozumpa glacier.',
      },
      {
        stops: [],
        title: 'Gokyo Ri & the lakes',
        base: 'Gokyo',
        transfer: 'Pre-dawn climb to Gokyo Ri (~5,357 m) for the panorama of Everest, Lhotse, Makalu and Cho Oyu, then rest or visit the upper lakes.',
      },
      {
        stops: [],
        title: 'Descend to Dole',
        base: 'Dole',
        transfer: 'Begin the descent back down the valley to Dole.',
      },
      {
        stops: [],
        title: 'Descend to Namche',
        base: 'Namche Bazaar',
        transfer: 'Continue down to Namche Bazaar.',
      },
      {
        stops: [],
        title: 'Trek to Lukla',
        base: 'Lukla',
        transfer: 'Final trekking day down to Lukla.',
      },
      {
        stops: [],
        title: 'Fly to Kathmandu',
        transfer: 'Fly Lukla → Kathmandu (or Ramechhap plus a drive). Keep a spare day for weather delays.',
      },
    ],
  },
  {
    id: 'upper-mustang-trek',
    title: 'Upper Mustang trek',
    region: 'Mustang (Gandaki)',
    photo: 'upper-mustang',
    summary: 'The old Tibetan-Buddhist kingdom beyond the Himalaya — the walled capital of Lo Manthang, cave monasteries and red-cliff villages in Nepal’s arid trans-Himalayan north.',
    bestSeason: 'Mar–Nov, the summer monsoon included — Upper Mustang lies in the rain shadow, so it stays relatively dry. Spring brings the Tiji festival at Lo Manthang; winter is very cold.',
    costNote: 'Indicative only: one of Nepal’s priciest treks because of the restricted-area permit — commonly around US$500 per person for the first 10 days (plus about US$50 a day beyond), on top of ACAP, guide, agency and the Jomsom flights. Confirm current fees and rules with a registered agency. Estimates, not quotes.',
    arrangeYourself: [
      'A registered trekking agency — the Upper Mustang restricted-area permit and ACAP must be arranged through one, with a licensed guide',
      'Pokhara–Jomsom flights (or the Beni jeep alternative)',
      'Teahouse accommodation on the trail',
      'Travel insurance covering high-altitude trekking',
    ],
    days: [
      {
        stops: [],
        title: 'Fly to Jomsom',
        base: 'Jomsom',
        transfer: 'Fly Pokhara → Jomsom (~20 min, morning only) — or jeep via Beni. Overnight at Jomsom before entering the restricted zone.',
      },
      {
        stops: ['kagbeni'],
        title: 'Enter the restricted zone at Kagbeni',
        base: 'Kagbeni / Chele',
        transfer: 'At Kagbeni the Upper Mustang restricted-area permit is checked; continue up the Kali Gandaki toward Chele.',
      },
      {
        stops: [],
        title: 'Trek to Geling',
        base: 'Geling',
        transfer: 'Cross high passes through the arid, wind-carved landscape toward Geling.',
      },
      {
        stops: [],
        title: 'Trek to Tsarang',
        base: 'Tsarang (Charang)',
        transfer: 'Via Ghami and its long mani walls to the old village of Tsarang (~3,560 m), with its fort and gompa.',
      },
      {
        stops: ['upper-mustang'],
        title: 'Trek to Lo Manthang',
        base: 'Lo Manthang',
        transfer: 'Reach the walled capital of Lo Manthang (~3,840 m), the heart of Upper Mustang’s Tibetan-Buddhist kingdom.',
      },
      {
        stops: [],
        title: 'Explore Lo Manthang',
        base: 'Lo Manthang',
        transfer: 'A full day among the monasteries and palace of Lo Manthang, with a side trip to the cave gompas of Chhoser.',
      },
      {
        stops: [],
        title: 'Return via Dhakmar & Ghar Gompa',
        base: 'Ghami',
        transfer: 'Return by the western route past the red cliffs of Dhakmar and the old monastery of Ghar Gompa.',
      },
      {
        stops: ['muktinath'],
        title: 'Down to Muktinath',
        base: 'Muktinath',
        transfer: 'Trek south out of the restricted zone toward the temple of Muktinath (~3,760 m).',
      },
      {
        stops: [],
        title: 'Jomsom & fly out',
        transfer: 'Down to Jomsom and the morning flight to Pokhara (weather permitting — keep a buffer day).',
      },
    ],
  },
  {
    id: 'tsum-valley-trek',
    title: 'Tsum Valley trek',
    region: 'Manaslu / Gorkha (Gandaki)',
    photo: 'tsum-valley',
    summary: 'A sacred “hidden valley” on the Tibetan border — the Buddhist gompas, mani walls and Ganesh Himal views of the restricted Tsum, branching off the Manaslu trail.',
    bestSeason: 'Sep–Nov and Mar–May. This is a high, remote restricted-area trek — acclimatize in the upper valley.',
    costNote: 'Indicative only: on the trail budget roughly US$30–55 per day; the Tsum restricted-area permit (priced per week), MCAP and guide/agency fees are extra. Confirm current fees with a registered agency. Estimates, not quotes.',
    arrangeYourself: [
      'A registered trekking agency — the Tsum restricted-area permit and MCAP must be arranged through one, with a licensed guide',
      'Kathmandu ↔ trailhead transport (jeep)',
      'Teahouse and homestay accommodation',
      'Travel insurance covering high-altitude trekking',
    ],
    days: [
      {
        stops: [],
        title: 'Drive to Machha Khola',
        base: 'Machha Khola',
        transfer: 'Drive Kathmandu → Soti Khola / Machha Khola (~8–9 hr) via Arughat in Gorkha.',
      },
      {
        stops: [],
        title: 'Trek to Jagat',
        base: 'Jagat',
        transfer: 'Trek up the Budhi Gandaki to Jagat, where the restricted-area permit is checked.',
      },
      {
        stops: ['tsum-valley'],
        title: 'Branch into the Tsum Valley',
        base: 'Chumling',
        transfer: 'Leave the Manaslu trail at Lokpa and climb into the hidden Tsum Valley to Chumling, with first views of Ganesh Himal.',
      },
      {
        stops: [],
        title: 'Trek to Chhokangparo',
        base: 'Chhokangparo',
        transfer: 'Climb into the Upper Tsum to Chhokangparo (~3,010 m), in open Tibetan-Buddhist country.',
      },
      {
        stops: [],
        title: 'Trek to Mu Gompa',
        base: 'Mu Gompa',
        transfer: 'Trek past Rachen nunnery and Milarepa’s cave to Mu Gompa (~3,700 m), the valley’s highest monastery near the Tibetan border.',
      },
      {
        stops: [],
        title: 'Explore the upper valley',
        base: 'Mu Gompa / Nile',
        transfer: 'A day among the high gompas and the village of Nile, with time to acclimatize.',
      },
      {
        stops: [],
        title: 'Descend to Chhokangparo',
        base: 'Chhokangparo',
        transfer: 'Begin the return down the valley to Chhokangparo.',
      },
      {
        stops: [],
        title: 'Descend to Lokpa',
        base: 'Lokpa',
        transfer: 'Continue down to Lokpa, rejoining the Budhi Gandaki.',
      },
      {
        stops: [],
        title: 'Trek to Jagat',
        base: 'Jagat',
        transfer: 'Trek back down the main valley to Jagat.',
      },
      {
        stops: [],
        title: 'Drive out to Kathmandu',
        transfer: 'Trek to the road head and drive back to Kathmandu — a long road day.',
      },
    ],
  },
  {
    id: 'khopra-danda-trek',
    title: 'Khopra Danda (Khopra Ridge) trek',
    region: 'Annapurna (Gandaki)',
    photo: 'khopra-danda',
    summary: 'A quieter community-run alternative to Poon Hill — rhododendron forest and the Khopra ridge below a close wall of Dhaulagiri and Annapurna South, with an optional climb to sacred Khayer Lake.',
    bestSeason: 'Oct–Nov and Mar–Apr. The upper ridge and Khayer Lake are cold and snow-prone in winter; the monsoon brings cloud and leeches.',
    costNote: 'Indicative only: budget roughly US$30–55 per day on the trail for lodging, meals and a guide/porter, excluding transport to Pokhara and permits (ACAP + TIMS). The Khopra ridge uses community lodges. Estimates, not quotes.',
    arrangeYourself: [
      'Transport Kathmandu ↔ Pokhara and the Ghandruk jeeps',
      'ACAP permit and TIMS card',
      'A guide and/or porter (recommended)',
      'Teahouse and community-lodge accommodation',
    ],
    days: [
      {
        stops: ['pokhara'],
        title: 'Pokhara',
        base: 'Pokhara',
        transfer: 'Fly or drive to Pokhara and overnight lakeside. Arrange your ACAP permit and TIMS card.',
      },
      {
        stops: [],
        title: 'Drive to Ghandruk, trek to Tadapani',
        base: 'Tadapani',
        transfer: 'Drive to the Ghandruk road head and trek up through forest to Tadapani (~2,610 m).',
      },
      {
        stops: [],
        title: 'Trek to Dobato',
        base: 'Dobato',
        transfer: 'Climb through rhododendron forest to the small ridge settlement of Dobato.',
      },
      {
        stops: ['khopra-danda'],
        title: 'Trek to Khopra Danda',
        base: 'Khopra Danda (community lodge)',
        transfer: 'Traverse to the Khopra ridge (~3,660 m) and its community lodge, with a close wall of Dhaulagiri and Annapurna South.',
      },
      {
        stops: [],
        title: 'Khayer Lake or down to Swanta',
        base: 'Swanta',
        transfer: 'Optional pre-dawn out-and-back to the sacred Khayer Lake (~4,660 m; no teahouses — carry food and go only if acclimatized), then descend toward Swanta village.',
      },
      {
        stops: [],
        title: 'Trek out & return to Pokhara',
        transfer: 'Walk down through Swanta and Ghandruk to the road head and drive back to Pokhara.',
      },
    ],
  },
  {
    id: 'pathibhara-east-hills',
    title: 'Pathibhara & the eastern hills',
    region: 'Eastern hills (Koshi)',
    photo: 'pathibhara',
    summary: 'A far-eastern journey most visitors miss — the tea gardens of Ilam and the ridge-top Shakti temple of Pathibhara, high above the hills of Taplejung.',
    bestSeason: 'Roughly mid-Feb to mid-Nov; Oct–Nov and spring give the clearest hill and mountain views. The upper ridge is cold and can be foggy.',
    costNote: 'Indicative only: budget roughly US$30–60 per day including road transport, a comfortable stay and meals, excluding the Kathmandu–Bhadrapur flights and temple offerings. Estimates — confirm locally.',
    arrangeYourself: [
      'Kathmandu–Bhadrapur flights (or the long-distance bus) and eastern-hills road transport',
      'Accommodation in Ilam and Taplejung',
      'Warm layers for the Pathibhara ridge',
    ],
    days: [
      {
        stops: ['ilam'],
        title: 'To the tea hills of Ilam',
        base: 'Ilam',
        transfer: 'Fly Kathmandu → Bhadrapur (~45 min) or take the night bus to Birtamod, then drive up into the tea hills of Ilam. Overnight amid the gardens.',
      },
      {
        stops: [],
        title: 'Drive to Taplejung',
        base: 'Phungling (Taplejung)',
        transfer: 'Drive from Ilam to Taplejung / Phungling (~6 hr, ~160 km) through the far-eastern hills.',
      },
      {
        stops: ['pathibhara'],
        title: 'Pilgrimage to Pathibhara',
        base: 'Phungling / Kaflepati',
        transfer: 'Drive to the Kaflepati trailhead and make the steep climb (over 1,000 m of ascent, ~3–4 hr) to the ridge-top Pathibhara Devi temple, a major Shakti pilgrimage site with wide Himalayan views.',
      },
      {
        stops: [],
        title: 'Return to the lowlands',
        base: 'Birtamod / Bhadrapur',
        transfer: 'Descend and drive back toward Birtamod / Bhadrapur in the Jhapa plains.',
      },
      {
        stops: [],
        title: 'Fly or drive to Kathmandu',
        transfer: 'Fly Bhadrapur → Kathmandu (~45 min) or take the bus. Add more time in Ilam if you have it.',
      },
    ],
  },
]

export function getStarterTrip(id: string | null) {
  return starterTrips.find((trip) => trip.id === id)
}
