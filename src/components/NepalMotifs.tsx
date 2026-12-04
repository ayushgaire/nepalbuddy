import type { CSSProperties } from 'react'

type MotifProps = { className?: string; style?: CSSProperties }

/**
 * Swayambhunath stupa — the "Monkey Temple" above Kathmandu. The white dome,
 * the harmika with the all-seeing Buddha eyes and stylised "ek" nose, the
 * thirteen gilded tiers (the stages to enlightenment) and the crowning gajur.
 * A clean, self-contained illustration for decorating open space.
 */
export function SwayambhunathStupa({ className, style }: MotifProps) {
  const gold = '#e3b23c'
  const goldDark = '#c9992f'
  const ink = '#1b2433'
  const terra = '#e2571e'
  const steps = Array.from({ length: 12 }, (_, i) => {
    const y = 158 - i * 7.2
    const t = (164 - y) / (164 - 74)
    const halfW = 23 - t * 10
    return (
      <line
        key={i}
        x1={120 - halfW}
        y1={y}
        x2={120 + halfW}
        y2={y}
        stroke={goldDark}
        strokeWidth="1"
        strokeOpacity="0.55"
      />
    )
  })
  return (
    <svg viewBox="0 0 240 320" className={className} style={style} aria-hidden fill="none">
      <defs>
        <linearGradient id="stupa-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.35" />
          <stop offset="1" stopColor="#000000" stopOpacity="0.12" />
        </linearGradient>
        <linearGradient id="stupa-dome" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#ece7dd" />
        </linearGradient>
      </defs>

      {/* stepped base */}
      <g stroke="#cbbda6" strokeWidth="1">
        <rect x="40" y="288" width="160" height="14" rx="3" fill="#e7ddcf" />
        <rect x="54" y="276" width="132" height="13" rx="3" fill="#ece3d5" />
        <rect x="68" y="266" width="104" height="12" rx="2" fill="#f1e9dc" />
      </g>

      {/* dome */}
      <path d="M62 266 A58 54 0 0 1 178 266 Z" fill="url(#stupa-dome)" stroke="#d8d2c6" strokeWidth="1.5" />

      {/* harmika cornice + eye box */}
      <rect x="86" y="164" width="68" height="9" rx="2" fill={gold} />
      <rect x="90" y="173" width="60" height="45" rx="2" fill="#ffffff" stroke={ink} strokeWidth="1.5" />

      {/* Buddha eyes */}
      <path d="M100 185 Q108 180.5 116 185" stroke={ink} strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <path d="M124 185 Q132 180.5 140 185" stroke={ink} strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <path d="M100 191 C104 187 112 187 116 191 C112 195 104 195 100 191 Z" fill="#fff" stroke={ink} strokeWidth="1.4" />
      <path d="M124 191 C128 187 136 187 140 191 C136 195 128 195 124 191 Z" fill="#fff" stroke={ink} strokeWidth="1.4" />
      <ellipse cx="108" cy="191.4" rx="2.4" ry="3" fill={ink} />
      <ellipse cx="132" cy="191.4" rx="2.4" ry="3" fill={ink} />
      {/* urna (third eye) */}
      <circle cx="120" cy="183" r="1.9" fill={terra} />
      {/* stylised 'ek' nose */}
      <path d="M120 197 q-5 4 -1.5 8 q4 3.5 1.5 6.5" stroke={terra} strokeWidth="2.3" fill="none" strokeLinecap="round" />

      {/* thirteen gilded tiers */}
      <path d="M96 164 L144 164 L130 74 L110 74 Z" fill={gold} />
      <path d="M96 164 L144 164 L130 74 L110 74 Z" fill="url(#stupa-gold)" />
      {steps}

      {/* pinnacle / gajur */}
      <path d="M104 74 L136 74 L120 58 Z" fill={gold} stroke={goldDark} strokeWidth="0.8" />
      <rect x="117.5" y="40" width="5" height="20" rx="2" fill={gold} />
      <circle cx="120" cy="37.5" r="3.4" fill={gold} stroke={goldDark} strokeWidth="0.6" />
    </svg>
  )
}

/* One multi-tiered Newari pagoda, drawn as a silhouette path (local origin at
   its base centre, rising in −y). Reused across the skyline. */
const PAGODA =
  'M -55 0 L -55 -14 L -40 -14 L -40 -54 L -58 -54 L -38 -78 L -32 -78 L -32 -104 ' +
  'L -48 -104 L -28 -124 L -22 -124 L -22 -144 L -34 -144 L 0 -170 L 34 -144 L 22 -144 ' +
  'L 22 -124 L 28 -124 L 48 -104 L 32 -104 L 32 -78 L 38 -78 L 58 -54 L 40 -54 L 40 -14 ' +
  'L 55 -14 L 55 0 Z'

/**
 * A Kathmandu Durbar Square skyline — a row of Newari pagoda temples with a
 * stupa among them, as a soft silhouette. Meant to sit full-width along the
 * base of a section, grounding it with a quiet nod to the valley's heritage.
 */
export function DurbarSkyline({ className, style }: MotifProps) {
  const temples = [
    { x: 150, s: 0.68 },
    { x: 360, s: 0.98 },
    { x: 905, s: 0.86 },
    { x: 1080, s: 0.6 },
  ]
  return (
    <svg
      viewBox="0 0 1200 200"
      preserveAspectRatio="xMidYMax meet"
      className={className}
      style={style}
      aria-hidden
      fill="#16213b"
    >
      <g opacity="0.1">
        {temples.map((t, i) => (
          <g key={i} transform={`translate(${t.x} 198) scale(${t.s})`}>
            <path d={PAGODA} />
            <rect x="-2" y="-188" width="4" height="20" rx="2" />
            <circle cx="0" cy="-190" r="4" />
          </g>
        ))}
        {/* a stupa among the temples */}
        <g transform="translate(640 198)">
          <path d="M-72 0 A72 66 0 0 1 72 0 Z" />
          <rect x="-20" y="-80" width="40" height="30" rx="2" />
          <path d="M-14 -80 L14 -80 L8 -152 L-8 -152 Z" />
          <rect x="-2.5" y="-170" width="5" height="20" rx="2" />
          <circle cx="0" cy="-172" r="5" />
        </g>
      </g>
    </svg>
  )
}
