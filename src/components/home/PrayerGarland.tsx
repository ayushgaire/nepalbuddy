/* A clean, designed prayer-flag garland (lung ta) — the five traditional
   colours in their fixed order (blue · white · red · green · yellow) on a
   gently drooping cord. This replaces the dense photographic strand: same
   cultural signal, far less visual noise. Evenly spaced, crisp at any width,
   themed from the --nb-flag-* tokens. Decorative only (aria-hidden). */

const FLAG_VARS = [
  'var(--nb-flag-blue)',
  'var(--nb-flag-white)',
  'var(--nb-flag-red)',
  'var(--nb-flag-green)',
  'var(--nb-flag-yellow)',
]

type Props = {
  className?: string
  /** Number of flags across the strand. */
  count?: number
}

export default function PrayerGarland({ className = '', count = 24 }: Props) {
  const W = 1200
  const H = 84
  const margin = 10
  const span = W - margin * 2
  const gap = span / (count - 1)
  const flagW = Math.min(gap * 0.66, 30)
  const flagH = flagW * 1.3
  const topY = 8
  const sag = 14 // shallow droop in the middle of the cord

  // Shallow parabola so the cord dips shy of its ends, like a hung strand.
  const cordY = (x: number) => topY + sag * (1 - Math.pow((2 * (x - margin)) / span - 1, 2))

  const flags = Array.from({ length: count }, (_, i) => {
    const x = margin + i * gap
    const y = cordY(x)
    return {
      x,
      y,
      fill: FLAG_VARS[i % FLAG_VARS.length],
      // tiny alternating lean so it reads as cloth catching the wind, not a ruler
      tilt: (i % 2 === 0 ? -1 : 1) * 2,
    }
  })

  const cordD = flags
    .map((f, i) => `${i === 0 ? 'M' : 'L'}${f.x.toFixed(1)},${(f.y - 0.5).toFixed(1)}`)
    .join(' ')

  return (
    <svg
      className={className}
      viewBox={`0 0 ${W} ${H}`}
      width="100%"
      preserveAspectRatio="xMidYMin meet"
      role="presentation"
      aria-hidden="true"
      focusable="false"
      style={{ filter: 'drop-shadow(0 2px 3px rgba(11,16,27,0.28))' }}
    >
      {/* the cord */}
      <path d={cordD} fill="none" stroke="rgba(28,24,20,0.55)" strokeWidth={1.4} strokeLinecap="round" />
      {flags.map((f, i) => (
        <g key={i} transform={`rotate(${f.tilt} ${f.x} ${f.y})`}>
          <rect
            x={f.x - flagW / 2}
            y={f.y}
            width={flagW}
            height={flagH}
            rx={1.5}
            fill={f.fill}
            stroke="rgba(11,16,27,0.10)"
            strokeWidth={0.75}
          />
        </g>
      ))}
    </svg>
  )
}
