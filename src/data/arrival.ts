/* ─────────────── Landing → Takeoff — the honest arrival guide ───────────────

   Everything a traveller needs from the moment they land at Tribhuvan (KTM)
   until they fly home: visa, SIM, money, the taxi, getting around, and the
   small things nobody tells you.

   NepalBuddy's rule holds here too: no invented numbers. Every figure below is
   a published fee or a researched, traveller-reported range, each stage carries
   its sources, and the whole set is stamped ARRIVAL_CHECKED_ISO. Prices and fees
   drift and visa rules change, so the UI says "checked on <date> — confirm with
   the source", never a fake live freshness. Where sources disagreed, the range
   is widened rather than a single number guessed.

   Sources (checked 17 Dec 2026):
   - Visa on arrival: Nepal Department of Immigration (immigration.gov.np),
     cross-checked with trekkingteam.com / ecotournepal.com visa guides.
   - Airport taxi: travellingmandala.com, layoverindex.com (KTM).
   - SIM: travelguidetoasia.com, stunningnepal.com (Ncell/NTC 2026 packs).
   - Money/ATMs: nepalhostels.com, theeverestholiday.com (bank fee schedules).
   - Intercity bus: 12go.asia, bussewa.com.np.
   - Emergency numbers: U.S. Embassy in Nepal (np.usembassy.gov).
*/

export const ARRIVAL_CHECKED_ISO = '2026-12-17'

export type ArrivalPhase = 'before' | 'airport' | 'ground' | 'depart'

export interface ArrivalFact {
  /** Short label for the row. */
  label: string
  /** The honest figure or answer — a range, never a fake-precise number. */
  value: string
  /** One line of context or a caveat. */
  note?: string
}

export interface ArrivalSource {
  label: string
  url: string
}

export interface ArrivalStage {
  id: string
  phase: ArrivalPhase
  /** Lucide icon name, resolved in the view. */
  icon: 'FileCheck2' | 'PlaneLanding' | 'Smartphone' | 'Banknote' | 'Car' | 'Bus' | 'Info' | 'PlaneTakeoff'
  title: string
  tagline: string
  facts: ArrivalFact[]
  /** Practical do/don't lines. */
  tips?: string[]
  sources: ArrivalSource[]
}

export const PHASE_LABEL: Record<ArrivalPhase, string> = {
  before: 'Before you land',
  airport: 'At the airport',
  ground: 'On the ground',
  depart: 'Flying home',
}

export const ARRIVAL_STAGES: ArrivalStage[] = [
  {
    id: 'visa',
    phase: 'before',
    icon: 'FileCheck2',
    title: 'Visa on arrival',
    tagline: 'Most nationalities get a tourist visa right at the airport — a little prep skips the queue.',
    facts: [
      { label: '15 days', value: 'US$30', note: 'Multiple entry' },
      { label: '30 days', value: 'US$50', note: 'Multiple entry' },
      { label: '90 days', value: 'US$125', note: 'Multiple entry' },
      { label: 'Passport', value: '6+ months valid', note: 'With at least one blank page' },
    ],
    tips: [
      'Fill the online “arrival” form on the Department of Immigration site within 15 days before you land — it skips the kiosk queue.',
      'Pay the fee in cash US dollars. Nepali and Indian rupees are not accepted at the visa counter.',
      'Bring a passport photo — some counters still ask for one.',
    ],
    sources: [
      { label: 'Dept. of Immigration', url: 'https://www.immigration.gov.np/' },
      { label: 'Visa guide 2026', url: 'https://www.ecotournepal.com/blog/nepal-visa-on-arrival-2026' },
    ],
  },
  {
    id: 'airport-order',
    phase: 'airport',
    icon: 'PlaneLanding',
    title: 'The first 30 minutes at Tribhuvan (KTM)',
    tagline: 'Do it in this order and you walk out sorted, not swarmed.',
    facts: [
      { label: '1 · Visa', value: 'Kiosk → fee counter', note: 'Pay in cash USD' },
      { label: '2 · Immigration', value: 'Passport stamp' },
      { label: '3 · Bags', value: 'Baggage belt' },
      { label: '4 · SIM + cash', value: 'Counters in arrivals' },
      { label: '5 · Taxi', value: 'Prepaid counter' },
    ],
    tips: [
      'Get your SIM and some rupees before you leave the building — you’ll want both for the ride.',
      'Ignore anyone who approaches you inside claiming your hotel is closed or full. It’s a common scam.',
    ],
    sources: [
      { label: 'KTM arrival guide', url: 'https://travellingmandala.com/kathmandu-airport-to-thamel/' },
    ],
  },
  {
    id: 'sim',
    phase: 'airport',
    icon: 'Smartphone',
    title: 'Getting online',
    tagline: 'A local SIM is cheap and makes maps, ride apps and messaging just work.',
    facts: [
      { label: 'Ncell · 7 days', value: '~NPR 595', note: 'High-data tourist pack' },
      { label: 'Ncell · 14 days', value: '~NPR 995' },
      { label: 'Ncell · 28 days', value: '~NPR 1,995' },
      { label: 'NTC SIM', value: '~NPR 90', note: 'Add a data pack on top' },
    ],
    tips: [
      'Ncell has the better signal in Kathmandu and Pokhara; Nepal Telecom (NTC) reaches further on remote trekking routes.',
      'Bring your passport and visa to register the SIM — some counters also want a photo.',
    ],
    sources: [
      { label: 'Airport SIM guide 2026', url: 'https://www.travelguidetoasia.com/articles/kathmandu-airport-sim-card-guide-2026.html' },
      { label: 'SIM comparison', url: 'https://www.stunningnepal.com/sim-cards-nepal/' },
    ],
  },
  {
    id: 'money',
    phase: 'airport',
    icon: 'Banknote',
    title: 'Money that works here',
    tagline: 'Nepal runs on cash. Cards work in cities; the trail does not take them.',
    facts: [
      { label: 'Currency', value: 'Nepalese rupee (NPR)', note: 'Roughly NPR 147 = US$1 — check the rate' },
      { label: 'ATM fee', value: '~NPR 660–900', note: 'Per withdrawal, plus your home bank’s fee' },
      { label: 'Withdrawal cap', value: '~NPR 25,000–35,000', note: 'Per transaction, varies by bank' },
      { label: 'Cards', value: 'Cities only', note: 'Carry cash for trails, buses and small shops' },
    ],
    tips: [
      'The ATM fee is a flat charge per withdrawal, so take out larger amounts less often.',
      'Keep some small notes — taxis, tea houses and tips rarely have change for big bills.',
    ],
    sources: [
      { label: 'Money in Nepal 2026', url: 'https://nepalhostels.com/guides/money-in-nepal-atm-cash' },
      { label: 'ATM fees by bank', url: 'https://theeverestholiday.com/blog/nepal-atm-limits-and-fees-for-foreign-cards' },
    ],
  },
  {
    id: 'taxi',
    phase: 'ground',
    icon: 'Car',
    title: 'Airport → your hotel',
    tagline: 'The fixed-price counter is the no-stress option; apps are cheaper if you’re online.',
    facts: [
      { label: 'Prepaid taxi', value: '~NPR 700–1,000', note: 'To Thamel; small surcharge after 9 pm' },
      { label: 'Ride app', value: '~NPR 300–800', note: 'Pathao / inDrive — needs a local SIM' },
      { label: 'Street taxi', value: '~NPR 500–700', note: 'Agree the fare before you get in' },
    ],
    tips: [
      'The prepaid counter is inside arrivals and sets a fixed price — no haggling, no surprises on your first day.',
      'On inDrive you name your own price; on Pathao it’s fixed up front. Both need mobile data, so sort your SIM first.',
    ],
    sources: [
      { label: 'Airport taxi fares', url: 'https://travellingmandala.com/kathmandu-airport-to-thamel/' },
      { label: 'Getting around KTM', url: 'https://www.inyourpocket.com/kathmandu/getting-around-kathmandu_81096f' },
    ],
  },
  {
    id: 'intercity',
    phase: 'ground',
    icon: 'Bus',
    title: 'Getting between cities',
    tagline: 'Tourist buses are comfortable and cheap; flights save a day each way.',
    facts: [
      { label: 'Tourist bus', value: '~US$10–25', note: 'Kathmandu ↔ Pokhara, about 7 hours' },
      { label: 'Local bus', value: '~US$4–7', note: 'Cheaper, slower, more local' },
      { label: 'Domestic flight', value: '~25 min', note: 'Kathmandu ↔ Pokhara, weather permitting' },
    ],
    tips: [
      'Book tourist-bus seats a day ahead in peak season and around Dashain, Tihar and New Year, when fares rise.',
      'Mountain flights are spectacular but weather-sensitive — leave a buffer day before any onward connection.',
    ],
    sources: [
      { label: 'KTM ↔ Pokhara buses', url: 'https://12go.asia/en/travel/kathmandu/pokhara' },
      { label: 'Bus prices 2026', url: 'https://bussewa.com.np/blogs/335/Kathmandu-to-Pokhara-Bus-Ticket-Price-&-Online-Booking-Guide-2026' },
    ],
  },
  {
    id: 'good-to-know',
    phase: 'ground',
    icon: 'Info',
    title: 'The small things',
    tagline: 'A handful of habits that keep the trip smooth and safe.',
    facts: [
      { label: 'Police', value: '100', note: '24/7, nationwide' },
      { label: 'Tourist Police', value: '1144', note: 'English-speaking helpline' },
      { label: 'Ambulance', value: '102' },
      { label: 'Fire', value: '101' },
    ],
    tips: [
      'Don’t drink the tap water — stick to sealed or filtered water, including for brushing teeth.',
      'Tipping is appreciated, not forced — around 10% in tourist restaurants; tip trek guides and porters separately.',
      'Power is 230V; bring a universal adapter, and a power bank for long bus and trail days.',
    ],
    sources: [
      { label: 'U.S. Embassy — emergencies', url: 'https://np.usembassy.gov/emergency-assistance/' },
    ],
  },
  {
    id: 'home',
    phase: 'depart',
    icon: 'PlaneTakeoff',
    title: 'Flying home',
    tagline: 'A calm last day beats a rushed one at the terminal.',
    facts: [
      { label: 'Arrive', value: '3 hours early', note: 'For international departures' },
      { label: 'Spare rupees', value: 'Spend them down', note: 'Re-exchanging NPR abroad is hard' },
      { label: 'Buffer', value: '1 day', note: 'If flying in from a trek or a domestic hop' },
    ],
    tips: [
      'Keep your onward boarding pass and passport handy — security checks start at the terminal entrance.',
      'Leave a day between a mountain flight and your international departure in case weather grounds it.',
    ],
    sources: [
      { label: 'KTM airport guide', url: 'https://travellingmandala.com/kathmandu-airport-to-thamel/' },
    ],
  },
]
