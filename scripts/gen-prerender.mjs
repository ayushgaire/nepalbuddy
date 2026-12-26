// Post-build prerender of per-route <head> metadata.
//
// nepalbuddy.com is a client-rendered SPA: the built index.html ships an empty
// <div id="root"></div> and the <Seo /> component sets the title, description,
// canonical and Open Graph / Twitter tags at runtime via JavaScript. Search
// crawlers that render JS (Google) cope, but social and LLM scrapers (Slack,
// iMessage, WhatsApp, Facebook, LinkedIn, X, many AI crawlers) do NOT run JS —
// so today every destination and journey link shares the same generic card.
//
// This step writes a static HTML file per indexable route — destination and
// journey detail pages plus the fixed content pages (Explore, Culture, About,
// legal, …) — with the correct <head> baked in, so those scrapers get real
// per-page metadata. It
// runs AFTER `vite build` (npm "postbuild") against the freshly built dist/,
// so each file references the current hashed assets and the SPA boots normally
// on top of it — the client <Seo /> simply updates the tags already present
// (it upserts by selector, so nothing is duplicated).
//
// Node-only, no headless browser, no new dependencies. Data is read through
// Vite's ssrLoadModule so the metadata is sourced from the same modules the app
// uses and can never drift from them. Fully reversible: delete this script, the
// "postbuild" hook, and the generated dist/<route>/index.html files.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { createServer } from 'vite'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
const SITE = 'https://nepalbuddy.com'
const FALLBACK_IMAGE = '/images/everest.jpg'

const template = readFileSync(join(dist, 'index.html'), 'utf8')

// Read the real data modules (TS + "@/" alias) without a browser.
const vite = await createServer({
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'error',
})
let destinations
let journeys
let localImage
let ROUTE_META
try {
  ;({ destinations } = await vite.ssrLoadModule('/src/data/destinations.ts'))
  ;({ journeys } = await vite.ssrLoadModule('/src/lib/journeys.ts'))
  ;({ localImage } = await vite.ssrLoadModule('/src/lib/images.ts'))
  ;({ ROUTE_META } = await vite.ssrLoadModule('/src/lib/routeMeta.ts'))
} finally {
  await vite.close()
}

const escAttr = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const abs = (url) => (url.startsWith('http') ? url : `${SITE}${url}`)

/** Replace a meta tag's content attribute in place, or insert the tag if absent. */
function setMeta(html, attr, key, value) {
  const re = new RegExp(`(<meta\\s+${attr}="${key}"[\\s\\S]*?content=")[\\s\\S]*?(")`)
  if (re.test(html)) return html.replace(re, `$1${escAttr(value)}$2`)
  return html.replace('</head>', `    <meta ${attr}="${key}" content="${escAttr(value)}" />\n  </head>`)
}

function setTitle(html, title) {
  return html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escAttr(title)}</title>`)
}

function setCanonical(html, url) {
  return html.replace(/(<link\s+rel="canonical"\s+href=")[^"]*(")/, `$1${escAttr(url)}$2`)
}

/** Append per-route JSON-LD, tagged so the client <Seo /> reuses it rather than adding a second. */
function addJsonLd(html, data) {
  const json = JSON.stringify(data).replace(/</g, '\\u003c')
  return html.replace(
    '</head>',
    `    <script type="application/ld+json" data-route-jsonld>${json}</script>\n  </head>`,
  )
}

function buildHtml({ title, description, path, image, type = 'article', imageAlt, jsonLd }) {
  const fullTitle = `${title} · NepalBuddy`
  const url = `${SITE}${path}`
  const img = abs(image || FALLBACK_IMAGE)
  let html = template
  html = setTitle(html, fullTitle)
  html = setMeta(html, 'name', 'description', description)
  html = setCanonical(html, url)
  html = setMeta(html, 'property', 'og:type', type)
  html = setMeta(html, 'property', 'og:title', fullTitle)
  html = setMeta(html, 'property', 'og:description', description)
  html = setMeta(html, 'property', 'og:url', url)
  html = setMeta(html, 'property', 'og:image', img)
  html = setMeta(html, 'name', 'twitter:title', fullTitle)
  html = setMeta(html, 'name', 'twitter:description', description)
  html = setMeta(html, 'name', 'twitter:image', img)
  if (imageAlt) {
    html = setMeta(html, 'property', 'og:image:alt', imageAlt)
    html = setMeta(html, 'name', 'twitter:image:alt', imageAlt)
  }
  if (jsonLd) html = addJsonLd(html, jsonLd)
  return html
}

function write(path, html) {
  const dir = join(dist, path)
  mkdirSync(dir, { recursive: true })
  writeFileSync(join(dir, 'index.html'), html)
}

let count = 0

// Destination detail pages — mirrors DestinationDetailPage's <Seo /> exactly.
for (const d of destinations) {
  const path = `/destinations/${d.slug}`
  const image = localImage(d.slug) ?? FALLBACK_IMAGE
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'TouristAttraction',
      name: d.name,
      description: d.summary,
      url: `${SITE}${path}`,
      image: abs(image),
      address: { '@type': 'PostalAddress', addressRegion: d.region, addressCountry: 'NP' },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
        { '@type': 'ListItem', position: 2, name: 'Explore', item: `${SITE}/explore` },
        { '@type': 'ListItem', position: 3, name: d.name, item: `${SITE}${path}` },
      ],
    },
  ]
  write(path, buildHtml({ title: d.name, description: d.summary, path, image, imageAlt: d.name, jsonLd }))
  count++
}

// Journey pages — mirrors JourneyPage's <Seo /> (runtime JSON-LD left to Google).
for (const j of journeys) {
  const t = j.trip
  const path = `/journeys/${t.id}`
  const image = localImage(t.photo) ?? FALLBACK_IMAGE
  const description = t.summary ?? `${j.days}-day route through ${t.region}, mapped stop by stop.`
  write(path, buildHtml({ title: t.title, description, path, image, imageAlt: t.title }))
  count++
}

// Fixed content pages (Explore, Culture, About, legal, …) — read from the same
// ROUTE_META the pages' <Seo /> consumes, so the static <head> can't drift. No
// per-page image, so the site fallback is used; type is "website" not "article".
let staticCount = 0
for (const [path, meta] of Object.entries(ROUTE_META)) {
  write(path, buildHtml({ title: meta.title, description: meta.description, path, type: meta.type ?? 'website' }))
  staticCount++
}

console.log(
  `Prerendered ${count + staticCount} route head blocks ` +
    `(${destinations.length} destinations + ${journeys.length} journeys + ${staticCount} content pages)`,
)
