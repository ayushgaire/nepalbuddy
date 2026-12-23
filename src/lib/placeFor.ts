import { destinations } from '@/data/destinations'
import type { Destination } from '@/data/types'

/* Words that don't name a place on their own: "Chitwan National Park" is found
   by "chitwan". "Durbar" and "square" stay in, so plain "Kathmandu" isn't
   read as Kathmandu Durbar Square. */
const STOP = new Set([
  'the', 'and', 'national', 'park', 'lake', 'temple', 'trek', 'valley', 'hill', 'hills', 'base',
  'camp', 'circuit', 'view', 'point', 'sanctuary', 'museum', 'cultural', 'river', 'rafting',
  'village', 'conservation', 'area', 'wildlife', 'reserve', 'cave', 'caves', 'fall', 'falls',
  'danda', 'peak', 'climb', 'stupa', 'monastery', 'garden', 'gorge', 'city', 'town', 'bazaar',
  'sunrise', 'dham',
])

const has = (text: string, w: string) => new RegExp(`(^|[^a-z])${w}([^a-z]|$)`).test(text)

const KEYS = destinations
  .map((d) => ({
    d,
    words: (d.shortName ?? d.name)
      .toLowerCase()
      .replace(/\(.*?\)/g, '')
      .split(/[^a-z]+/)
      .filter((w) => w.length > 3 && !STOP.has(w)),
  }))
  .filter((k) => k.words.length > 0)

/** The place a listing's location names, if one clearly does (all of the
 *  place's own words appear in it). Longest name wins, so "Patan Durbar
 *  Square" beats a shorter match. */
export function placeFor(location: string): Destination | undefined {
  const l = location.toLowerCase()
  let best: Destination | undefined
  let len = 0
  for (const { d, words } of KEYS) {
    if (words.every((w) => has(l, w))) {
      const n = words.join(' ').length
      if (n > len) {
        best = d
        len = n
      }
    }
  }
  return best
}
