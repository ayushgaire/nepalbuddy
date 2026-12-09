import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { MapPin, ArrowRight } from 'lucide-react'
import { destinations } from '@/data/destinations'
import { COORDS } from '@/data/coords'
import { categoryColor } from '@/components/map/NepalMap'
import { Verified } from '@/components/trust/TrustChips'

/* ── Concept B · "The Living Map" ──
   The hero IS a map of Nepal. Every pin is a real catalogue place, plotted from
   its real coordinates (src/data/coords). Ink-on-paper, contour-line backdrop —
   cartographic, not a mountain photo. Hover a pin → preview. No major travel
   competitor leads with a map, and we already ship leaflet. */

const W = 1000
const H = 430
// Bounding box with a little padding around Nepal's real extent.
const LNG0 = 80, LNG1 = 88.3, LAT0 = 26.3, LAT1 = 30.6
const px = (lng: number) => ((lng - LNG0) / (LNG1 - LNG0)) * W
const py = (lat: number) => ((LAT1 - lat) / (LAT1 - LAT0)) * H

const ANCHORS = [
  { slug: 'kathmandu-durbar-square', label: 'Kathmandu' },
  { slug: 'phewa-lake', label: 'Pokhara' },
  { slug: 'everest-base-camp', label: 'Everest' },
  { slug: 'chitwan-national-park', label: 'Chitwan' },
  { slug: 'upper-mustang', label: 'Mustang' },
  { slug: 'rara-lake', label: 'Rara' },
]

export default function ConceptMap() {
  const pins = useMemo(
    () =>
      destinations
        .map((d) => {
          const c = COORDS[d.slug]
          return c ? { d, x: px(c[1]), y: py(c[0]) } : null
        })
        .filter((p): p is { d: (typeof destinations)[number]; x: number; y: number } => !!p),
    [],
  )
  const [sel, setSel] = useState<string | null>(null)
  const selected = sel ? pins.find((p) => p.d.slug === sel) : null

  return (
    <section className="relative overflow-hidden bg-paper" aria-label="Explore Nepal by place">
      {/* faint topographic texture behind the map */}
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[1fr_320px] lg:items-center">
          <div className="relative">
            <div className="mb-5 max-w-lg">
              <h1
                className="text-balance text-[clamp(2rem,4.5vw,3.25rem)] font-semibold leading-[1.04] text-ink"
                style={{ fontFamily: 'Clash Display, Plus Jakarta Sans, sans-serif' }}
              >
                Every corner of Nepal, on one map
              </h1>
              <p className="mt-3 text-[15px] leading-relaxed text-muted">
                {pins.length} verified places plotted by their real coordinates. Hover the map, or
                start from a region.
              </p>
            </div>

            <svg
              viewBox={`0 0 ${W} ${H}`}
              className="w-full rounded-token-xl border border-line bg-surface"
              role="img"
              aria-label={`Map of Nepal with ${pins.length} places`}
            >
              {/* contour backdrop — a few elevation-like bands, decorative */}
              {[0.3, 0.46, 0.62].map((t, i) => (
                <path
                  key={i}
                  d={contour(t)}
                  fill="none"
                  stroke="var(--nb-line)"
                  strokeWidth={1.5}
                />
              ))}
              <line x1={0} y1={H * 0.74} x2={W} y2={H * 0.74} stroke="var(--nb-line)" strokeDasharray="4 6" />
              <text x={10} y={H * 0.74 - 8} className="fill-faint" style={{ fontSize: 13 }}>
                Terai lowlands
              </text>

              {pins.map((p) => (
                <circle
                  key={p.d.slug}
                  cx={p.x}
                  cy={p.y}
                  r={sel === p.d.slug ? 7 : p.d.featured ? 4.5 : 3.2}
                  fill={categoryColor(p.d.category)}
                  fillOpacity={sel && sel !== p.d.slug ? 0.35 : 0.9}
                  stroke={sel === p.d.slug ? 'var(--nb-ink)' : 'white'}
                  strokeWidth={sel === p.d.slug ? 2 : 1}
                  onMouseEnter={() => setSel(p.d.slug)}
                  className="cursor-pointer transition-all"
                />
              ))}

              {ANCHORS.map((a) => {
                const c = COORDS[a.slug]
                if (!c) return null
                return (
                  <text
                    key={a.slug}
                    x={px(c[1]) + 8}
                    y={py(c[0]) + 4}
                    className="fill-ink"
                    style={{ fontSize: 14, fontWeight: 700 }}
                  >
                    {a.label}
                  </text>
                )
              })}
            </svg>
          </div>

          {/* preview panel */}
          <aside className="rounded-token-xl border border-line bg-surface p-5">
            {selected ? (
              <>
                <img
                  src={`/images/${selected.d.slug}.jpg`}
                  onError={(e) => ((e.currentTarget.style.display = 'none'))}
                  alt={selected.d.name}
                  className="mb-3 aspect-[16/10] w-full rounded-token object-cover"
                />
                <p className="inline-flex items-center gap-1 text-[12px] font-semibold text-muted">
                  <MapPin size={12} /> {selected.d.region}
                </p>
                <h3 className="mt-1 text-[19px] font-bold text-ink" style={{ fontFamily: 'Clash Display, sans-serif' }}>
                  {selected.d.shortName ?? selected.d.name}
                </h3>
                <p className="mt-2 text-[13.5px] leading-relaxed text-muted">{selected.d.tagline}</p>
                <div className="mt-3"><Verified /></div>
                <Link
                  to={`/destinations/${selected.d.slug}`}
                  className="mt-4 inline-flex items-center gap-1.5 text-[14px] font-bold text-brand-600 hover:text-brand-700"
                >
                  View guide <ArrowRight size={15} />
                </Link>
              </>
            ) : (
              <p className="text-[14px] leading-relaxed text-muted">
                Hover a pin to preview a place. Dot colour shows its type — treks, temples, lakes,
                wildlife and more.
              </p>
            )}
            <Link
              to="/explore"
              className="mt-5 inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-ink px-4 py-2.5 text-[13.5px] font-bold text-white hover:bg-brand-600"
            >
              Open the full map <ArrowRight size={15} />
            </Link>
          </aside>
        </div>
      </div>
    </section>
  )
}

// A soft horizontal "ridge line" across the map for texture (purely decorative).
function contour(t: number): string {
  const y = H * t
  const pts: string[] = []
  for (let x = 0; x <= W; x += 50) {
    const yy = y + Math.sin((x / W) * Math.PI * 4 + t * 10) * 14
    pts.push(`${x},${yy.toFixed(1)}`)
  }
  return 'M' + pts.join(' L')
}
