import type { Category } from '@/data/types'
import localSlugs from '@/data/local-images.json'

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

/**
 * Photo URL for a destination. Prefers a real local photo; otherwise falls back
 * to a seeded Picsum placeholder (stable per slug). Rendered on top of a themed
 * gradient so the UI still looks intentional while loading / offline.
 */
export function photo(seed: string, w = 1200, h = 800) {
  const local = localImage(seed)
  if (local) return local
  return `https://picsum.photos/seed/${encodeURIComponent('nb-' + seed)}/${w}/${h}`
}

const CATEGORY_GRADIENTS: Record<Category, string> = {
  Treks: 'linear-gradient(135deg,#1e3a5f 0%,#2d5a7b 45%,#8fb8d6 100%)',
  'Day Hikes': 'linear-gradient(135deg,#2d4a2b 0%,#4a7c4e 50%,#a8d08a 100%)',
  'Religious Sites': 'linear-gradient(135deg,#7a3b12 0%,#c2691f 50%,#f0b86e 100%)',
  'Heritage & Cities': 'linear-gradient(135deg,#5a2d3a 0%,#9b4a5e 50%,#d99fae 100%)',
  'Wildlife & Safari': 'linear-gradient(135deg,#2f3d1c 0%,#5c6b2f 50%,#9fae5a 100%)',
  Lakes: 'linear-gradient(135deg,#123a4a 0%,#1f6b7a 50%,#7fc5cf 100%)',
  Viewpoints: 'linear-gradient(135deg,#3a2d5a 0%,#5e4a9b 50%,#a99fd9 100%)',
  Waterfalls: 'linear-gradient(135deg,#0f3a3a 0%,#1f6b6b 50%,#7fcfc5 100%)',
  Caves: 'linear-gradient(135deg,#2a2a33 0%,#45454f 50%,#8a8a96 100%)',
  Adventure: 'linear-gradient(135deg,#5a1e1e 0%,#9b3838 50%,#d98f8f 100%)',
}

export function categoryGradient(category: Category) {
  return CATEGORY_GRADIENTS[category] ?? CATEGORY_GRADIENTS.Treks
}
