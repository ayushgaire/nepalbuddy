// Ways to get between Nepal's main travel hubs, Rome2rio-style: pick two
// places, see each way to make the trip, roughly how long it takes, and where
// to book it yourself.
//
// Honesty notes:
// - Times are typical, not timetables. Weather, roads and schedules change them.
// - Most times come from our own route notes (src/data/starterTrips.ts), which
//   were checked against operators when written. Chitwan times come from
//   kimkim's "Getting to Chitwan National Park" guide (5+ hours by road,
//   20-minute flight to Bharatpur, about 16 km from Sauraha).
// - We name airlines only from CAAN's domestic operator list and never claim
//   which one flies a route today: the traveller checks on the airline's site.

export type HubId =
  | 'kathmandu' | 'pokhara' | 'chitwan' | 'lumbini' | 'lukla' | 'jomsom' | 'ilam' | 'bardia' | 'janakpur'
  | 'koshi' | 'tumlingtar' | 'rara' | 'juphal' | 'shuklaphanta'

export const HUBS: { id: HubId; name: string; ne: string; hint: string }[] = [
  { id: 'kathmandu', name: 'Kathmandu', ne: 'काठमाडौं', hint: 'International airport' },
  { id: 'pokhara', name: 'Pokhara', ne: 'पोखरा', hint: 'Lakes, Annapurna treks' },
  { id: 'chitwan', name: 'Chitwan (Sauraha)', ne: 'चितवन', hint: 'Jungle safari' },
  { id: 'lumbini', name: 'Lumbini', ne: 'लुम्बिनी', hint: 'Birthplace of the Buddha' },
  { id: 'lukla', name: 'Lukla (Everest)', ne: 'लुक्ला', hint: 'Everest treks start here' },
  { id: 'jomsom', name: 'Jomsom (Mustang)', ne: 'जोमसोम', hint: 'Mustang and Muktinath' },
  { id: 'ilam', name: 'Ilam', ne: 'इलाम', hint: 'Tea country, far east' },
  { id: 'bardia', name: 'Bardia', ne: 'बर्दिया', hint: 'Tigers, far west' },
  { id: 'janakpur', name: 'Janakpur', ne: 'जनकपुर', hint: 'Janaki Mandir, Mithila art' },
  { id: 'koshi', name: 'Koshi Tappu', ne: 'कोशी टप्पु', hint: 'Wetland birds, far east' },
  { id: 'tumlingtar', name: 'Tumlingtar (Makalu)', ne: 'तुम्लिङटार', hint: 'Makalu treks start here' },
  { id: 'rara', name: 'Rara Lake', ne: 'रारा', hint: 'Nepal’s biggest lake, far west' },
  { id: 'juphal', name: 'Juphal (Dolpo)', ne: 'जुफाल', hint: 'Dolpo treks start here' },
  { id: 'shuklaphanta', name: 'Shuklaphanta', ne: 'शुक्लाफाँटा', hint: 'Grassland wildlife, far west' },
]

export type RouteMode = 'flight' | 'bus' | 'drive' | 'jeep'

export interface RouteOption {
  mode: RouteMode
  /** Typical door-to-door time, as a short phrase. */
  time: string
  /** One short line: the catch or the useful detail. */
  note?: string
  /** Where to book: 'airlines' (the CAAN list), 'bus' (bus sites) or none. */
  book?: 'airlines' | 'bus'
}

export interface HubRoute {
  a: HubId
  b: HubId
  options: RouteOption[]
  source: { label: string; url?: string }
}

const OUR_NOTES = { label: 'NepalBuddy route notes' }
const KIMKIM = { label: 'kimkim: getting to Chitwan', url: 'https://www.kimkim.com/ab/getting-to-chitwan-national-park' }

export const HUB_ROUTES: HubRoute[] = [
  {
    a: 'kathmandu', b: 'pokhara', source: OUR_NOTES,
    options: [
      { mode: 'flight', time: 'About 25 min', note: 'Many flights a day', book: 'airlines' },
      { mode: 'bus', time: 'About 6–7 hr', note: 'Tourist buses, book a seat online', book: 'bus' },
    ],
  },
  {
    a: 'kathmandu', b: 'chitwan', source: KIMKIM,
    options: [
      { mode: 'flight', time: '20 min + taxi', note: 'Fly to Bharatpur, about 16 km from Sauraha', book: 'airlines' },
      { mode: 'bus', time: '5+ hr', note: 'Tourist buses leave Thamel early morning', book: 'bus' },
      { mode: 'drive', time: '5+ hr', note: 'Traffic and roadworks can add hours' },
    ],
  },
  {
    a: 'pokhara', b: 'chitwan', source: KIMKIM,
    options: [
      { mode: 'bus', time: '5+ hr', note: 'Arrives at the tourist bus park by Sauraha', book: 'bus' },
      { mode: 'drive', time: '5+ hr' },
    ],
  },
  {
    a: 'kathmandu', b: 'lumbini', source: OUR_NOTES,
    options: [
      { mode: 'flight', time: '35 min + 30–40 min road', note: 'Fly to Bhairahawa, then drive to Lumbini', book: 'airlines' },
    ],
  },
  {
    a: 'kathmandu', b: 'lukla', source: OUR_NOTES,
    options: [
      { mode: 'flight', time: 'About 30 min', note: 'In peak months it often leaves from Ramechhap, a 3.5–5 hr drive first. Keep spare days for weather.', book: 'airlines' },
    ],
  },
  {
    a: 'pokhara', b: 'jomsom', source: OUR_NOTES,
    options: [
      { mode: 'flight', time: 'About 20 min', note: 'Mornings only, often grounded by wind', book: 'airlines' },
      { mode: 'jeep', time: 'By road via Beni', note: 'The way out when flights are grounded' },
    ],
  },
  {
    a: 'kathmandu', b: 'ilam', source: OUR_NOTES,
    options: [
      { mode: 'flight', time: '45 min + 2.5–3 hr jeep', note: 'Fly to Bhadrapur, then drive up into the hills', book: 'airlines' },
      { mode: 'bus', time: 'About 12–15 hr', note: 'Overland, often overnight', book: 'bus' },
    ],
  },
  {
    a: 'kathmandu', b: 'bardia', source: OUR_NOTES,
    options: [
      { mode: 'flight', time: '1 hr + 2.5–3 hr road', note: 'Fly to Nepalgunj, then drive to Thakurdwara', book: 'airlines' },
      { mode: 'bus', time: 'About 12–16 hr', note: 'A daily direct tourist bus', book: 'bus' },
    ],
  },
  {
    a: 'kathmandu', b: 'janakpur', source: OUR_NOTES,
    options: [{ mode: 'flight', time: 'About 25–30 min', note: 'Several flights a day', book: 'airlines' }],
  },
  {
    a: 'kathmandu', b: 'koshi', source: OUR_NOTES,
    options: [{ mode: 'flight', time: 'Flight, then road', note: 'Fly to Biratnagar, then drive to the reserve', book: 'airlines' }],
  },
  {
    a: 'kathmandu', b: 'tumlingtar', source: OUR_NOTES,
    options: [{ mode: 'flight', time: 'Direct flight', note: 'Then drive on to Num for the Makalu trail', book: 'airlines' }],
  },
  {
    a: 'kathmandu', b: 'rara', source: OUR_NOTES,
    options: [
      { mode: 'flight', time: '1 hr, then 45–50 min + 2–3 hr walk', note: 'A night in Nepalgunj, then a mountain flight to Talcha. Cloud often delays it.', book: 'airlines' },
    ],
  },
  {
    a: 'kathmandu', b: 'juphal', source: OUR_NOTES,
    options: [{ mode: 'flight', time: 'Two flights via Nepalgunj', note: 'Juphal is the Dolpo airstrip; walk down to Dunai', book: 'airlines' }],
  },
  {
    a: 'kathmandu', b: 'shuklaphanta', source: OUR_NOTES,
    options: [{ mode: 'flight', time: 'About 1 hr 10, then 1–3 hr road', note: 'Fly to Dhangadhi, then drive toward Mahendranagar', book: 'airlines' }],
  },
]

export function findRoute(a: HubId, b: HubId): HubRoute | undefined {
  return HUB_ROUTES.find((r) => (r.a === a && r.b === b) || (r.a === b && r.b === a))
}

/** The fewest legs between two hubs (a breadth-first search over our routes). */
export function planRoute(a: HubId, b: HubId): HubRoute[] {
  if (a === b) return []
  const prev = new Map<HubId, HubId>([[a, a]])
  const queue: HubId[] = [a]
  while (queue.length) {
    const at = queue.shift()!
    if (at === b) break
    for (const next of reachableFrom(at)) {
      if (!prev.has(next)) {
        prev.set(next, at)
        queue.push(next)
      }
    }
  }
  if (!prev.has(b)) return []
  const path: HubId[] = [b]
  while (path[0] !== a) path.unshift(prev.get(path[0])!)
  return path.slice(1).map((to, i) => findRoute(path[i], to)!)
}

/** Hubs you can reach directly from a hub. */
export function reachableFrom(a: HubId): HubId[] {
  return HUB_ROUTES.flatMap((r) => (r.a === a ? [r.b] : r.b === a ? [r.a] : []))
}

export const hubName = (id: HubId) => HUBS.find((h) => h.id === id)?.name ?? id
