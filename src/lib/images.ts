import type { Category } from '@/data/types'
import localSlugs from '@/data/local-images.json'
import { ACCENT } from '@/lib/palette'

/**
 * Slugs for which we have a real, freely-licensed local photo in
 * /public/images/<slug>.jpg (sourced from Wikimedia/Wikipedia lead images).
 * Generated from the files actually present in /public/images.
 */
export const LOCAL_IMAGE_SLUGS = new Set<string>(localSlugs as string[])

/** Path to the local real photo for a slug, if we have one. */
export function localImage(slug: string): string | undefined {
  return LOCAL_IMAGE_SLUGS.has(slug) ? `/images/${slug}.jpg` : undefined
}

/** Turn a slug into a readable place name, e.g. "begnas-lake" -> "Begnas Lake". */
function slugToName(slug: string): string {
  return slug
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim()
}

/**
 * An on-brand placeholder tile for a place we have no photo of yet: the flag
 * colours with the place name on top. Returned as an inline SVG so it works in a
 * plain <img>. We never show a blank frame or an unrelated stock image — a
 * traveller should only ever see a real photo of a place or a clearly-labelled
 * card of that place.
 */
export function placeholderImage(seed: string, w = 1200, h = 800): string {
  const name = slugToName(seed)
  const fontSize = Math.round(Math.min(w, h) / 11)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${ACCENT}"/><stop offset="1" stop-color="#5c4033"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#g)"/><text x="50%" y="50%" fill="#ffffff" fill-opacity="0.96" font-family="Plus Jakarta Sans, Segoe UI, sans-serif" font-size="${fontSize}" font-weight="700" text-anchor="middle" dominant-baseline="middle">${name.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</text></svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

/**
 * Photo URL for a destination. Prefers a real local photo; otherwise returns an
 * on-brand named placeholder tile (never a blank frame or a random stock image).
 */
/** The 720 px copy of a local photo, for thumbnails; falls back to photo(). */
export function smallPhoto(slug: string, w = 320, h = 240): string {
  return LOCAL_IMAGE_SLUGS.has(slug) ? `/images/sm/${slug}.jpg` : placeholderImage(slug, w, h)
}

export function photo(slug: string, w = 1200, h = 800): string {
  return localImage(slug) ?? placeholderImage(slug, w, h)
}

const CATEGORY_GRADIENTS: Record<Category, string> = {
  Treks: 'linear-gradient(135deg,#1f2d3d 0%,#3b5572 50%,#9fb4c8 100%)',
  'Day Hikes': 'linear-gradient(135deg,#2f3a45 0%,#5f7d9c 50%,#b7c6d4 100%)',
  'Religious Sites': 'linear-gradient(135deg,#3d2f26 0%,#7a5f4a 50%,#c9b6a0 100%)',
  'Heritage & Cities': 'linear-gradient(135deg,#2e2622 0%,#5c4033 50%,#b3a08e 100%)',
  'Wildlife & Safari': 'linear-gradient(135deg,#2f2a22 0%,#6b5d48 50%,#b9ab92 100%)',
  Lakes: 'linear-gradient(135deg,#1d2c3b 0%,#4f6f8f 50%,#a9bfd2 100%)',
  Viewpoints: 'linear-gradient(135deg,#22272e 0%,#4b5663 50%,#a5afba 100%)',
  Waterfalls: 'linear-gradient(135deg,#24323f 0%,#5f7d9c 50%,#c3d0dc 100%)',
  Caves: 'linear-gradient(135deg,#2a2a33 0%,#45454f 50%,#8a8a96 100%)',
  Adventure: 'linear-gradient(135deg,#3a3029 0%,#7a6a52 50%,#c8bba7 100%)',
}

export function categoryGradient(category: Category) {
  return CATEGORY_GRADIENTS[category] ?? CATEGORY_GRADIENTS.Treks
}
