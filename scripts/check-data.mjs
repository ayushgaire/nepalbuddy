// Checks the site's hand-written data before every build, so a typo in a slug,
// a broken link format or a repeated photo stops the build instead of reaching
// visitors. No network: it only reads our own files. Run: npm run check:data

import { build } from 'esbuild'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const tmp = join(root, 'node_modules', '.cache', 'check-data')
mkdirSync(tmp, { recursive: true })
const entry = join(tmp, 'entry.ts')
writeFileSync(
  entry,
  `export { destinations } from '@/data/destinations'
export { hotels } from '@/data/hotels'
export { activities } from '@/data/activities'
export { starterTrips } from '@/data/starterTrips'
export { VIEWPOINTS } from '@/lib/mountainView'
export { default as localImages } from '@/data/local-images.json'
`,
)
const out = join(tmp, 'bundle.mjs')
await build({
  entryPoints: [entry],
  bundle: true,
  platform: 'node',
  format: 'esm',
  outfile: out,
  alias: { '@': join(root, 'src') },
  logLevel: 'error',
})
const d = await import(pathToFileURL(out).href + `?t=${Date.now()}`)
rmSync(tmp, { recursive: true, force: true })

const errors = []
const warnings = []
const fail = (msg) => errors.push(msg)
const warn = (msg) => warnings.push(msg)

function unique(label, items, key) {
  const seen = new Set()
  for (const it of items) {
    const k = key(it)
    if (seen.has(k)) fail(`${label}: "${k}" appears twice`)
    seen.add(k)
  }
}

// Domains our research found taken over by spam or gambling pages (23 December
// 2026). A link to any of them, or a subdomain, stops the build.
const BLOCKED_HOSTS = [
  'tharumuseum.org',
  'internationalmountainmuseum.org',
  'dhulikhelmountainresort.com',
  'hotelfewa.com',
  'summit-nepal.com',
]

function httpsUrl(label, url) {
  if (url == null) return
  try {
    const u = new URL(url)
    const host = u.hostname.replace(/^www\./, '')
    if (BLOCKED_HOSTS.some((b) => host === b || host.endsWith('.' + b))) fail(`${label}: links to ${host}, a site that now shows spam`)
    if (u.protocol !== 'https:' && u.protocol !== 'mailto:' && u.protocol !== 'tel:') fail(`${label}: not https (${url})`)
  } catch {
    fail(`${label}: not a valid link (${url})`)
  }
}

const destSlugs = new Set(d.destinations.map((x) => x.slug))
const images = new Set(d.localImages)

// Places
unique('Place slug', d.destinations, (x) => x.slug)
for (const p of d.destinations) {
  if (p.lat != null && p.lng != null && (p.lat < 26.3 || p.lat > 30.5 || p.lng < 80 || p.lng > 88.3)) {
    fail(`Place ${p.slug}: coordinates ${p.lat}, ${p.lng} are outside Nepal`)
  }
  httpsUrl(`Place ${p.slug} official link`, p.officialUrl)
  // The quick fact and the elevation chart must not disagree: no listed stop
  // may be higher than the place's maximum altitude.
  const metres = (text) => Number(text?.replace(/,/g, '').match(/(\d{3,4})\s*m\b/)?.[1] ?? 0)
  const highest = Math.max(0, ...(p.route ?? []).map((s) => metres(s.altitude)))
  if (p.maxAltitude && highest > metres(p.maxAltitude)) {
    fail(`Place ${p.slug}: a route stop is at ${highest} m, above its maximum altitude ${p.maxAltitude}`)
  }
}

// A misplaced pin gives the wrong weather: Everest Base Camp once sat on the
// summit and read -38°C. Reference points are from Wikipedia ("Everest base
// camps"), and OpenStreetMap agrees to within 1.4 km.
const REFERENCE_POINTS = { 'everest-base-camp': [28.0072, 86.8594] }
const REFERENCE_TOLERANCE_KM = 2
for (const [slug, [lat, lng]] of Object.entries(REFERENCE_POINTS)) {
  const p = d.destinations.find((x) => x.slug === slug)
  if (p?.lat == null || p?.lng == null) {
    fail(`Place ${slug}: has a reference point but no coordinates`)
    continue
  }
  // Flat-earth distance is plenty at this scale: 111 km to a degree of latitude.
  const km = 111 * Math.hypot(p.lat - lat, (p.lng - lng) * Math.cos((lat * Math.PI) / 180))
  if (km > REFERENCE_TOLERANCE_KM) fail(`Place ${slug}: pin is ${km.toFixed(1)} km from its reference point ${lat}, ${lng}`)
}

// Stays and things to do
for (const [label, list] of [['Stay', d.hotels], ['Activity', d.activities]]) {
  unique(`${label} slug`, list, (x) => x.slug)
  for (const x of list) {
    if (!x.bookingUrl) fail(`${label} ${x.slug}: no booking or contact link`)
    httpsUrl(`${label} ${x.slug} booking link`, x.bookingUrl)
    httpsUrl(`${label} ${x.slug} official link`, x.officialUrl)
    for (const s of x.sources ?? []) httpsUrl(`${label} ${x.slug} source`, s.url)
    if (!x.description || x.description.length > 160) fail(`${label} ${x.slug}: description missing or longer than 160 characters`)
  }
}

// Journeys
unique('Journey id', d.starterTrips, (t) => t.id)
unique('Journey cover photo', d.starterTrips, (t) => t.photo)
for (const t of d.starterTrips) {
  if (!images.has(t.photo)) warn(`Journey ${t.id}: cover photo "${t.photo}" has no local image, so it shows a name tile`)
  t.days.forEach((day, i) => {
    for (const s of day.stops) if (!destSlugs.has(s)) fail(`Journey ${t.id}, day ${i + 1}: unknown place "${s}"`)
  })
  if (!t.days.some((day) => day.stops.length)) fail(`Journey ${t.id}: no stops`)
}

// Mountain view and route finder
for (const v of d.VIEWPOINTS) if (!destSlugs.has(v.slug)) fail(`Mountain view: unknown place "${v.slug}"`)

if (warnings.length) console.warn(`Data check notes (${warnings.length}):\n- ` + warnings.join('\n- '))
if (errors.length) {
  console.error(`Data check failed (${errors.length}):\n- ` + errors.join('\n- '))
  process.exit(1)
}
console.log(
  `Data check passed: ${d.destinations.length} places, ${d.hotels.length} stays, ` +
    `${d.activities.length} activities, ${d.starterTrips.length} journeys.`,
)
