import type { CSSProperties } from 'react'

type MotifProps = { className?: string; style?: CSSProperties }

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

/**
 * A wide "one line of Nepal" scene — the Himalaya skyline, a few Newari pagodas,
 * the double-pennant national flag on its pole, a Pokhara paraglider and a
 * Chitwan one-horned rhino — all as a single faint silhouette. Meant to sit
 * full-width along the base of an otherwise empty (white) section to ground it.
 */
export function NepalScene({ className, style }: MotifProps) {
  const ink = '#16213b'
  return (
    <svg
      viewBox="0 0 1600 320"
      preserveAspectRatio="xMidYMax meet"
      className={className}
      style={style}
      aria-hidden
      fill={ink}
    >
      {/* far Himalaya range */}
      <path
        opacity="0.05"
        d="M0 320 L0 190 L150 96 L270 176 L430 70 L580 186 L740 48 L910 176 L1060 96 L1230 186 L1370 108 L1510 186 L1600 140 L1600 320 Z"
      />
      {/* near range */}
      <path
        opacity="0.08"
        d="M0 320 L0 236 L190 158 L350 244 L530 158 L710 252 L890 158 L1070 244 L1250 166 L1430 252 L1600 186 L1600 320 Z"
      />

      {/* foreground silhouettes */}
      <g opacity="0.11">
        {/* pagoda temples along the base */}
        {[
          { x: 250, s: 0.72 },
          { x: 520, s: 0.95 },
          { x: 1080, s: 0.66 },
        ].map((t, i) => (
          <g key={i} transform={`translate(${t.x} 320) scale(${t.s})`}>
            <path d={PAGODA} />
            <rect x="-2" y="-188" width="4" height="20" rx="2" />
            <circle cx="0" cy="-190" r="4" />
          </g>
        ))}

        {/* national flag — the double pennant on its pole */}
        <rect x="762" y="120" width="4" height="200" />
        <path d="M766 124 L826 152 L780 164 L836 202 L766 216 Z" />

        {/* Chitwan one-horned rhino, grazing at the base */}
        <g transform="translate(1300 320)">
          <path d="M-60 0 L-60 -26 Q-58 -58 -20 -62 L36 -62 Q58 -60 60 -34 L64 -36 L58 -20 L52 -30 Q50 -24 44 -22 L44 0 L34 0 L34 -20 L-32 -20 L-32 0 L-42 0 L-42 -22 Q-54 -22 -60 -14 Z" />
          {/* horn */}
          <path d="M60 -34 L74 -40 L63 -30 Z" />
        </g>
      </g>

      {/* Pokhara paraglider, drifting over the range */}
      <g opacity="0.1">
        <path d="M1150 74 Q1200 44 1250 74" fill="none" stroke={ink} strokeWidth="3.5" />
        <line x1="1162" y1="78" x2="1198" y2="116" stroke={ink} strokeWidth="2" />
        <line x1="1238" y1="78" x2="1202" y2="116" stroke={ink} strokeWidth="2" />
        <circle cx="1200" cy="122" r="6" />
      </g>
    </svg>
  )
}
