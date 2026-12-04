import { useId } from 'react'

type Pt = { x: number; y: number }

/**
 * Traditional Nepali prayer-flag garland (lungta) drawn as hanging cloth.
 * The five colours appear in ritual order — blue (sky), white (air), red (fire),
 * green (water), yellow (earth) — repeating along a gently sagging cord.
 *
 * Geometry is prop-driven so the same garland can drape across a hero or sit
 * subtly atop a section. Gradient/filter ids are made unique per instance so
 * several garlands can live on one page without clashing.
 */
export default function PrayerGarland({
  className,
  count = 14,
  from = { x: 752, y: 12 },
  to = { x: 112, y: 96 },
  sag = 30,
  opacity = 1,
  viewBox = '0 0 760 160',
}: {
  className?: string
  count?: number
  from?: Pt
  to?: Pt
  sag?: number
  opacity?: number
  viewBox?: string
}) {
  const uid = useId().replace(/[:]/g, '')
  const sheen = `pf-sheen-${uid}`
  const shadow = `pf-shadow-${uid}`

  const palette = ['#1f74b8', '#f4f2ec', '#d83a2c', '#2fa054', '#edb12b']
  const at = (i: number): Pt => {
    const t = i / (count - 1)
    return {
      x: from.x + (to.x - from.x) * t,
      y: from.y + (to.y - from.y) * t + sag * Math.sin(Math.PI * t),
    }
  }
  const pts = Array.from({ length: count }, (_, i) => at(i))
  const cord = pts.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')
  const flag = 'M -14 0 L 14 0 L 14 32 Q 7 38 0 33 Q -7 28 -14 35 Z'

  return (
    <svg aria-hidden preserveAspectRatio="xMidYMin meet" viewBox={viewBox} className={className} style={{ opacity }}>
      <defs>
        <linearGradient id={sheen} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.24" />
          <stop offset="0.5" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="1" stopColor="#000000" stopOpacity="0.18" />
        </linearGradient>
        <filter id={shadow} x="-40%" y="-20%" width="180%" height="180%">
          <feDropShadow dx="0" dy="1.5" stdDeviation="1.6" floodColor="#1b1f27" floodOpacity="0.22" />
        </filter>
      </defs>
      <path d={cord} fill="none" stroke="#aab0bb" strokeWidth="1.6" strokeOpacity="0.85" />
      {pts.map((p, i) => {
        const tilt = (i % 2 === 0 ? -3.2 : 3.2) + (i - (count - 1) / 2) * 0.5
        const color = palette[i % 5]
        const isWhite = i % 5 === 1
        return (
          <g
            key={i}
            transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${tilt.toFixed(1)})`}
            filter={`url(#${shadow})`}
          >
            <path d={flag} fill={color} stroke={isWhite ? '#d9d6cd' : 'none'} strokeWidth="0.6" />
            <path d={flag} fill={`url(#${sheen})`} />
            {/* faint woodblock-print hint */}
            <rect x="-8.5" y="9" width="17" height="1.8" rx="0.9" fill="#1b1f27" opacity="0.07" />
            <rect x="-6" y="15" width="12" height="1.4" rx="0.7" fill="#1b1f27" opacity="0.05" />
          </g>
        )
      })}
    </svg>
  )
}
