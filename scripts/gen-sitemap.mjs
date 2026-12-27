// Generates public/sitemap.xml from the real route list + destination slugs.
// Runs automatically before `npm run build` (see the "prebuild" script), so the
// sitemap never goes stale as destinations are added. No network, no deps.

import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const SITE = 'https://nepalbuddy.com'

// Static, indexable routes (private/thin ones are excluded here and in robots.txt).
const staticPaths = [
  '/',
  '/explore',
  '/agencies',
  '/hotels',
  '/activities',
  '/experiences',
  '/culture',
  '/permits',
  '/arrival',
  '/prices',
  '/travel-smart',
  '/conditions',
  '/readiness',
  '/trek-planner',
  '/plan',
  '/about',
  '/privacy',
  '/terms',
  '/accessibility',
  '/data-sources',
]

// Destination detail pages — the bulk of the indexable surface.
const destSrc = readFileSync(join(root, 'src/data/destinations.ts'), 'utf8')
const slugs = [...destSrc.matchAll(/slug:\s*'([^']+)'/g)].map((m) => m[1])
const destPaths = slugs.map((s) => `/destinations/${s}`)

// New sections (kept apart from the list above so other edits to it merge cleanly).
const sectionPaths = ['/journeys', '/events', '/culture', '/getting-around', '/when-to-go']

// Journey pages — one per ready-made route.
const tripSrc = readFileSync(join(root, 'src/data/starterTrips.ts'), 'utf8')
const tripIds = [...tripSrc.matchAll(/^\s{4}id:\s*'([^']+)'/gm)].map((m) => m[1])
const journeyPaths = tripIds.map((id) => `/journeys/${id}`)

const today = new Date().toISOString().slice(0, 10)
const urls = [...new Set([...staticPaths, ...sectionPaths, ...journeyPaths, ...destPaths])]

const body = urls
  .map(
    (p) =>
      `  <url>\n    <loc>${SITE}${p}</loc>\n    <lastmod>${today}</lastmod>\n` +
      `    <changefreq>${p === '/' ? 'weekly' : 'monthly'}</changefreq>\n` +
      `    <priority>${p === '/' ? '1.0' : p.startsWith('/destinations/') ? '0.7' : '0.8'}</priority>\n  </url>`,
  )
  .join('\n')

const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`

writeFileSync(join(root, 'public/sitemap.xml'), xml)
console.log(`sitemap.xml: ${urls.length} URLs (${slugs.length} destinations)`)
