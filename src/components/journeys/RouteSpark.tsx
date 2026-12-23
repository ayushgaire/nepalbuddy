import type { JourneyStop } from '@/lib/journeys'

/* A tiny drawing of the route's real shape: mapped stops scaled into a box and
   joined in order. North is up. Decorative — the map is the real thing. */
export default function RouteSpark({ stops, className = '' }: { stops: JourneyStop[]; className?: string }) {
  const pts = stops.filter((s) => s.lat != null && s.lng != null)
  if (pts.length < 2) return null
  const lats = pts.map((p) => p.lat!)
  const lngs = pts.map((p) => p.lng!)
  const [minLat, maxLat, minLng, maxLng] = [Math.min(...lats), Math.max(...lats), Math.min(...lngs), Math.max(...lngs)]
  const span = Math.max(maxLat - minLat, maxLng - minLng) || 1
  const W = 64
  const pad = 6
  const xy = pts.map((p) => [
    pad + ((p.lng! - minLng) / span) * (W - pad * 2),
    pad + ((maxLat - p.lat!) / span) * (W - pad * 2),
  ])
  const d = xy.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')
  return (
    <svg viewBox={`0 0 ${W} ${W}`} className={className} aria-hidden>
      <path d={d} fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="1 4" strokeLinecap="round" />
      {xy.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i === 0 || i === xy.length - 1 ? 3.2 : 2.2} fill="currentColor" />
      ))}
    </svg>
  )
}
