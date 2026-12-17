import { useId, useMemo, useState } from 'react'
import { Mountain, TrendingUp, CalendarDays, AlertTriangle, Coffee } from 'lucide-react'
import type { RouteStop } from '@/data/types'

/**
 * Interactive elevation & acclimatisation profile for a trek.
 *
 * Everything here is derived from the trek's real day-by-day `route` data —
 * no altitudes are invented. The acclimatisation cautions apply the widely
 * published rule of thumb (CDC Yellow Book / Wilderness Medical Society):
 * above 3,000 m, raise sleeping altitude by no more than ~500 m per day.
 * It is a planning aid, not medical advice.
 */
const SAFE_GAIN = 500 // m/day above 3,000 m
const HIGH = 3000 // m — altitude above which the gain rule applies

const parseAlt = (s?: string): number | null => {
  if (!s) return null
  const n = parseInt(s.replace(/[^\d]/g, ''), 10)
  return Number.isFinite(n) && n > 0 ? n : null
}

type Pt = { i: number; day: string; name: string; alt: number; acclim: boolean; gain: number; fast: boolean }

export default function ElevationProfile({ route, name }: { route: RouteStop[]; name: string }) {
  const uid = useId().replace(/[:]/g, '')
  const [hover, setHover] = useState<number | null>(null)

  const pts = useMemo<Pt[]>(() => {
    const raw = route
      .map((s) => ({ day: s.day ?? '', name: s.name, alt: parseAlt(s.altitude), acclim: /acclimat/i.test(s.name) }))
      .filter((s): s is { day: string; name: string; alt: number; acclim: boolean } => s.alt !== null)
    return raw.map((s, i) => {
      const gain = i === 0 ? 0 : s.alt - raw[i - 1].alt
      return { ...s, i, gain, fast: gain > SAFE_GAIN && s.alt > HIGH }
    })
  }, [route])

  if (pts.length < 2) return null

  const alts = pts.map((p) => p.alt)
  const maxAlt = Math.max(...alts)
  const minAlt = Math.min(...alts)
  const totalAscent = pts.reduce((a, p) => a + (p.gain > 0 ? p.gain : 0), 0)
  const acclimDays = pts.filter((p) => p.acclim).length
  const flags = pts.filter((p) => p.fast)

  // ── chart geometry ──
  const W = 720, H = 260, L = 46, R = 14, T = 18, B = 36
  const iw = W - L - R, ih = H - T - B
  const lo = minAlt - (maxAlt - minAlt) * 0.12 - 1
  const hi = maxAlt + (maxAlt - minAlt) * 0.12 + 1
  const x = (i: number) => L + (pts.length === 1 ? iw / 2 : (i / (pts.length - 1)) * iw)
  const y = (a: number) => T + (1 - (a - lo) / (hi - lo)) * ih
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.alt).toFixed(1)}`).join(' ')
  const area = `${line} L${x(pts.length - 1).toFixed(1)},${(T + ih).toFixed(1)} L${x(0).toFixed(1)},${(T + ih).toFixed(1)} Z`
  const gridAlts = [minAlt, Math.round((minAlt + maxAlt) / 2), maxAlt]

  const hp = hover != null ? pts[hover] : null

  return (
    <div className="animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-xl font-bold text-ink-900">Elevation &amp; acclimatisation</h2>
        <span className="rounded-full bg-brand-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-brand-600">
          Built from this route
        </span>
      </div>

      {/* summary chips */}
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Chip icon={Mountain} label="Max altitude" value={`${maxAlt.toLocaleString()} m`} />
        <Chip icon={TrendingUp} label="Total ascent" value={`+${totalAscent.toLocaleString()} m`} />
        <Chip icon={CalendarDays} label="Days charted" value={`${pts.length}`} />
        <Chip icon={Coffee} label="Acclimatise days" value={acclimDays ? `${acclimDays}` : '—'} />
      </div>

      {/* chart */}
      <div className="relative mt-5 rounded-2xl border border-ink-900/[0.07] bg-white p-3 shadow-card">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img"
          aria-label={`Altitude by day for ${name}: from ${minAlt} to ${maxAlt} metres.`}>
          <defs>
            <linearGradient id={`g-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#C85A2E" stopOpacity="0.28" />
              <stop offset="1" stopColor="#C85A2E" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {/* danger zone shading above 3,000 m */}
          {hi > HIGH && (
            <rect x={L} y={y(hi)} width={iw} height={Math.max(0, y(Math.min(HIGH, hi)) - y(hi))}
              fill="#d83a2c" opacity="0.045" />
          )}
          {HIGH > lo && HIGH < hi && (
            <g>
              <line x1={L} y1={y(HIGH)} x2={W - R} y2={y(HIGH)} stroke="#d83a2c" strokeWidth="1"
                strokeDasharray="4 4" opacity="0.5" />
              <text x={W - R} y={y(HIGH) - 4} textAnchor="end" className="fill-[#d83a2c]" fontSize="10" fontWeight="700">
                3,000 m
              </text>
            </g>
          )}

          {/* y grid + labels */}
          {gridAlts.map((a, k) => (
            <g key={k}>
              <line x1={L} y1={y(a)} x2={W - R} y2={y(a)} stroke="#16213b" strokeOpacity="0.07" strokeWidth="1" />
              <text x={L - 8} y={y(a) + 3} textAnchor="end" className="fill-ink-400" fontSize="10">
                {a.toLocaleString()}
              </text>
            </g>
          ))}

          <path d={area} fill={`url(#g-${uid})`} />
          <path d={line} fill="none" stroke="#C85A2E" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round" />

          {/* points */}
          {pts.map((p, i) => (
            <g key={i}>
              {p.acclim && <circle cx={x(i)} cy={y(p.alt)} r="7" fill="#1f74b8" opacity="0.14" />}
              <circle
                cx={x(i)} cy={y(p.alt)} r={hover === i ? 5.5 : 4}
                fill={p.fast ? '#d83a2c' : p.acclim ? '#1f74b8' : '#C85A2E'}
                stroke="#fff" strokeWidth="1.6"
              />
              <text x={x(i)} y={H - 16} textAnchor="middle" className="fill-ink-400" fontSize="9.5">
                {i + 1}
              </text>
              {/* transparent hit target */}
              <rect
                x={x(i) - (iw / pts.length) / 2} y={T} width={iw / pts.length} height={ih}
                fill="transparent" onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}
                style={{ cursor: 'pointer' }}
              />
            </g>
          ))}
          <text x={L} y={H - 2} className="fill-ink-300" fontSize="9.5">Day</text>
          <g className="stroke-ink-300" fill="none" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
            <line x1={L + 26} y1={H - 5} x2={L + 38} y2={H - 5} />
            <path d={`M${L + 34} ${H - 8} L${L + 38} ${H - 5} L${L + 34} ${H - 2}`} />
          </g>
        </svg>

        {/* tooltip */}
        {hp && (
          <div
            className="pointer-events-none absolute z-10 w-max max-w-[220px] -translate-x-1/2 rounded-xl bg-ink-950 px-3 py-2 text-xs text-white shadow-lift"
            style={{ left: `${(x(hp.i) / W) * 100}%`, top: `${(y(hp.alt) / H) * 100}%`, transform: 'translate(-50%,-115%)' }}
          >
            <p className="font-bold">{hp.day || `Day ${hp.i + 1}`} · {hp.alt.toLocaleString()} m</p>
            <p className="mt-0.5 text-white/75">{hp.name}</p>
            {hp.gain !== 0 && (
              <p className={`mt-0.5 font-semibold ${hp.fast ? 'text-[#ff9a8d]' : 'text-white/60'}`}>
                {hp.gain > 0 ? '+' : '−'}{Math.abs(hp.gain).toLocaleString()} m vs previous day
              </p>
            )}
          </div>
        )}
      </div>

      {/* legend */}
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-ink-500">
        <span className="inline-flex items-center gap-1.5"><Dot c="#C85A2E" /> Altitude reached</span>
        <span className="inline-flex items-center gap-1.5"><Dot c="#1f74b8" /> Acclimatisation day</span>
        <span className="inline-flex items-center gap-1.5"><Dot c="#d83a2c" /> Fast ascent (&gt;500 m above 3,000 m)</span>
      </div>

      {/* acclimatisation cautions */}
      {flags.length > 0 && (
        <div className="mt-4 rounded-2xl border border-[#d83a2c]/25 bg-[#d83a2c]/[0.05] p-4">
          <p className="flex items-center gap-2 text-sm font-bold text-[#b5291b]">
            <AlertTriangle size={16} /> Watch your ascent rate on {flags.length === 1 ? 'this day' : 'these days'}
          </p>
          <ul className="mt-2 space-y-1.5 text-[13px] text-ink-600">
            {flags.map((p) => (
              <li key={p.i}>
                <strong>{p.day || `Day ${p.i + 1}`}</strong> climbs <strong>+{p.gain.toLocaleString()} m</strong> to{' '}
                {p.alt.toLocaleString()} m — above the ~500 m/day guideline. Consider an extra acclimatisation day or a
                higher-sleep-lower rest.
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="mt-3 text-[11px] leading-relaxed text-ink-400">
        Altitudes are the high point reached on each day of this route and may differ from where you sleep.
        Acclimatisation guidance is the general rule of thumb from the{' '}
        <a href="https://www.cdc.gov/yellow-book/hcp/environmental-hazards-risks/high-altitude-travel-and-altitude-illness.html"
          target="_blank" rel="noopener noreferrer" className="underline hover:text-brand-600">CDC Yellow Book</a>{' '}
        and Wilderness Medical Society — above 3,000 m, raise sleeping altitude by no more than ~500 m/day and add a
        rest day per ~1,000 m gained. This is a planning aid, <strong>not medical advice</strong>; consult a doctor and a
        licensed guide.
      </p>
    </div>
  )
}

function Chip({ icon: Icon, label, value }: { icon: typeof Mountain; label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-ink-900/[0.06] bg-white p-3 shadow-card">
      <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-500/10 text-brand-600">
        <Icon size={16} />
      </span>
      <p className="mt-2 text-lg font-extrabold leading-none text-ink-900">{value}</p>
      <p className="mt-1 text-[11.5px] text-ink-500">{label}</p>
    </div>
  )
}

function Dot({ c }: { c: string }) {
  return <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: c }} />
}
