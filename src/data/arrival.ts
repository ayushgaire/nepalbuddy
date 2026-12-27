// Arrival-in-Nepal essentials. Figures are indicative and sourced; always
// shown with a "checked on" date, never as a live quote. Used by /arrival: the
// step list (ARRIVAL_STAGES) and the first-hours planner (ESSENTIALS, LANDING_WINDOWS).

export const ARRIVAL_CHECKED_ISO = '2026-12-18'

/** The deeper checklist rendered on the /arrival guide page. */
export const ARRIVAL_STAGES = [
  {
    title: 'Visa on arrival',
    body: 'Most nationalities get a tourist visa at Tribhuvan airport: 30 USD for 15 days, 50 USD for 30 days, 125 USD for 90 days, all multiple entry. Indian nationals do not need a visa; the Immigration fee page lists no separate SAARC rate, so confirm the current provision if you hold a SAARC passport. Fill the online arrival form before you fly and bring clean USD cash as a backup for the fee counter.',
    source: 'Nepal Department of Immigration',
    url: 'https://immigration.gov.np/eta-visa-nepal',
  },
  {
    title: 'Get a SIM',
    body: 'Ncell sells TouristPro plans at the arrivals counter: around NPR 595 for 7 days, NPR 995 for 14 days and NPR 1,995 for 28 days, unlimited with fair use. Bring your original passport to register. Counter hours are not published, so have a little data backup in case it is closed.',
    source: 'Ncell tourist SIM plans',
    url: 'https://www.ncell.com.np/en/individual/tourist-sim',
  },
  {
    title: 'Cash and ATMs',
    body: 'Cash is essential outside Kathmandu and Pokhara, so withdraw what you need before heading to the trail. Check the Nepal Rastra Bank rate and compare the fee your card issuer, an ATM or an exchange counter charges before you change money.',
    source: 'Nepal Rastra Bank exchange rates',
    url: 'https://www.nrb.org.np/forex/',
  },
  {
    title: 'Airport to the city',
    body: 'A prepaid taxi from the counter inside arrivals is about NPR 900 to Thamel (roughly 6 USD), with a fixed fare and a receipt. The ride is 20 to 45 minutes depending on traffic. Ride-hailing apps are not allowed to pick up inside the airport, so you would have to walk out to book one.',
    source: 'Tribhuvan International Airport',
    url: 'https://tiairport.com.np/faq/en',
  },
  {
    title: 'Where to stay first',
    body: 'Thamel is the tourist hub with the most hotels, gear shops and places to eat, but it is loud. Boudha and Patan are calmer bases a short ride away. Pin your first hotel before you land so the taxi has a clear destination.',
    source: 'Nepal Tourism Board',
    url: 'https://ntb.gov.np/en/plan-your-trip',
  },
  {
    title: 'Altitude and safety',
    body: 'Nepal is a safe place to travel. Above 3,000 m, plan a slow ascent and carry travel insurance that covers high-altitude helicopter evacuation. Do not drink tap water anywhere, choose busy restaurants with freshly cooked hot food, and remove your shoes before entering temples and homes.',
    source: 'Nepal Tourism Board',
    url: 'https://ntb.gov.np/en/plan-your-trip/before-you-come',
  },
] as const

export interface ArrivalEssential {
  label: string
  value: string
  note: string
}

/** The four numbers a first-time arrival needs, shown as quick facts at home. */
export const ARRIVAL_ESSENTIALS: ArrivalEssential[] = [
  { label: 'Visa on arrival', value: '$30 · $50 · $125', note: '15, 30 or 90 days, multiple entry. Indian nationals need no visa; SAARC rate not listed — confirm.' },
  { label: 'Tourist SIM', value: 'NPR 595–1,995', note: 'Ncell TouristPro, 7 to 28 days. Passport to register at arrivals.' },
  { label: 'Airport taxi', value: '≈ NPR 900', note: 'Prepaid to Thamel, about $6.25. A 20 to 45 minute ride.' },
  { label: 'Cash', value: 'Rupees, in hand', note: 'Withdraw in the city first. Cash is essential outside Kathmandu and Pokhara.' },
]

export interface LandingWindow {
  key: string
  label: string
  time: string
  summary: string
  steps: string[]
}

/** First-few-hours plan, keyed to when the flight lands. */
export const LANDING_WINDOWS: LandingWindow[] = [
  {
    key: 'morning',
    label: 'Morning',
    time: 'Before noon',
    summary: 'You land with the whole day ahead.',
    steps: [
      'Clear the visa counter, then immigration and bags.',
      'Grab an Ncell SIM and some rupees in arrivals.',
      'Take a prepaid taxi to your hotel and drop your bags.',
      'Walk Thamel to shake off the flight, early night.',
    ],
  },
  {
    key: 'afternoon',
    label: 'Afternoon',
    time: 'Noon to 6pm',
    summary: 'Enough light to settle in before dark.',
    steps: [
      'Sort visa, SIM and cash at the arrivals counters.',
      'Prepaid taxi to your hotel before the evening rush.',
      'Settle in, then an easy dinner close by.',
    ],
  },
  {
    key: 'evening',
    label: 'Evening',
    time: '6pm to 10pm',
    summary: 'Counters may be winding down.',
    steps: [
      'Keep a little USD cash ready in case the SIM counter is shut.',
      'Prepaid taxi straight to your hotel, the fare is fixed after dark.',
      'Sort your SIM and rupees in the morning.',
    ],
  },
  {
    key: 'late',
    label: 'Late night',
    time: 'After 10pm',
    summary: 'Keep the first night simple.',
    steps: [
      'Pre-book an airport pickup with your hotel if you can.',
      'Otherwise take the prepaid taxi, nothing else at this hour.',
      'Sleep. Sort the SIM, cash and plans tomorrow.',
    ],
  },
]
