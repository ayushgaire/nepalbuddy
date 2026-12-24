// Generate AVIF copies of every local JPEG photo, at both the full (1600w) and
// small (720w) sizes we already ship. AVIF is ~35–45% smaller than these JPEGs
// at a quality with no visible loss; browsers without AVIF (~5%) fall back to
// the existing JPEG via <picture>, so there is no regression for them.
//
// WebP is deliberately NOT generated: measured against these already-efficient
// JPEGs it saved only ~5–9% at safe quality — not worth doubling the asset count.
//
// Idempotent: skips an .avif that is already newer than its source .jpg. Run
// `npm run gen:images` after adding or replacing a photo. Output is committed so
// deploys don't pay the (slow) AVIF encode cost.

import sharp from 'sharp'
import { readdir } from 'node:fs/promises'
import { existsSync, statSync } from 'node:fs'
import path from 'node:path'

const ROOT = 'public/images'
const FULL_QUALITY = 55
const SM_QUALITY = 58
const EFFORT = 4 // sharp AVIF effort 0–9; 4 balances encode time vs size

async function convertDir(dir, quality, exts, match) {
  const entries = await readdir(dir)
  const srcs = entries.filter(
    (f) => exts.some((e) => f.toLowerCase().endsWith(e)) && (!match || match.test(f)),
  )
  let made = 0
  let skipped = 0
  for (const f of srcs) {
    const src = path.join(dir, f)
    const out = src.replace(/\.(jpg|png)$/i, '.avif')
    if (existsSync(out) && statSync(out).mtimeMs >= statSync(src).mtimeMs) {
      skipped++
      continue
    }
    // AVIF keeps alpha for the transparent PNG mascots.
    await sharp(src).avif({ quality, effort: EFFORT }).toFile(out)
    made++
  }
  return { made, skipped, total: srcs.length }
}

const full = await convertDir(ROOT, FULL_QUALITY, ['.jpg'])
const sm = await convertDir(path.join(ROOT, 'sm'), SM_QUALITY, ['.jpg'])
// The sizable decorative mascot PNGs also render on every page; convert them.
// Logos are left as crisp PNG (brand marks, and they don't go through <picture>).
const png = await convertDir(ROOT, SM_QUALITY, ['.png'], /^mascot/i)
console.log(`AVIF full (q${FULL_QUALITY}): ${full.made} made, ${full.skipped} up-to-date (${full.total} total)`)
console.log(`AVIF sm   (q${SM_QUALITY}): ${sm.made} made, ${sm.skipped} up-to-date (${sm.total} total)`)
console.log(`AVIF png  (q${SM_QUALITY}): ${png.made} made, ${png.skipped} up-to-date (${png.total} total)`)
