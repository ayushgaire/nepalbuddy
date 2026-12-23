import { useMemo, useRef, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { Mountain, Wind, Thermometer, ShieldCheck, ShieldAlert, AlertTriangle } from 'lucide-react'
import { destinations } from '@/data/destinations'
import { metres } from '@/lib/journeys'
import { cn } from '@/lib/utils'

/* Nepal in one slice: a layered 3D cross-section from the Terai to Everest.
   Pick a place or drag the height and the scene shows how high that is, how
   thin the air gets and what to watch for. Numbers come from:
   - place heights: each destination's own maxAltitude in our data
   - Everest 8,848.86 m: 2020 Nepal–China survey (Wikipedia, Mount Everest)
   - Kathmandu 1,400 m, Pokhara 822 m, Terai low point about 60 m: Wikipedia
   - air: ICAO standard atmosphere, p/p0 = (1 − 2.25577e−5·h)^5.25588
     (gives 69% at 3,050 m, matching the CDC Yellow Book figure)
   - cooling: standard lapse rate, 6.5 °C per 1,000 m (rough guide only)
   - advice: CDC Yellow Book, High-Altitude Travel and Altitude Illness */

const CDC = 'https://www.cdc.gov/yellow-book/hcp/environmental-hazards-risks/high-altitude-travel-and-altitude-illness.html'
const TOP = 8849
const VB_H = 600

interface Place { name: string; h: number; slug?: string }

const ANCHORS: Place[] = [
  { name: 'Terai plains', h: 60 },
  { name: 'Pokhara', h: 822, slug: 'pokhara' },
  { name: 'Kathmandu', h: 1400 },
  { name: 'Mount Everest summit', h: 8849 },
]
const PLACES: Place[] = [
  ...ANCHORS,
  ...destinations.flatMap((d) => {
    const h = metres(d.maxAltitude)
    return h ? [{ name: d.name.replace(/ Trek$| Peak Climb$/, ''), h, slug: d.slug }] : []
  }),
]
  .filter((p, i, all) => all.findIndex((q) => q.name === p.name) === i)
  .sort((a, b) => a.h - b.h)

/** Landmarks drawn on the scene, placed along the profile south → north. */
const LANDMARKS: { label: string; h: number; x: number }[] = [
  { label: 'Terai', h: 60, x: 7 },
  { label: 'Kathmandu', h: 1400, x: 36 },
  { label: 'Poon Hill', h: 3210, x: 52 },
  { label: 'Base camp', h: 5364, x: 70 },
  { label: 'Everest', h: 8849, x: 82 },
]

/** Square-root scale so the low country is not squashed flat. */
const yOf = (h: number) => VB_H * (1 - 0.06 - 0.86 * Math.sqrt(Math.max(0, h) / TOP))
const pct = (h: number) => (yOf(h) / VB_H) * 100
const air = (h: number) => Math.round(Math.pow(1 - 2.25577e-5 * h, 5.25588) * 100)
const fmt = (h: number) => `${Math.round(h).toLocaleString('en-US')} m`

function zone(h: number) {
  if (h < 600) return { ne: 'तराई', en: 'Terai' }
  if (h < 3000) return { ne: 'पहाड', en: 'Hills' }
  return { ne: 'हिमाल', en: 'Himal' }
}

function advice(h: number) {
  if (h < 2450) return { tone: 'ok' as const, text: 'No altitude worries here.' }
  if (h < 3000) return { tone: 'care' as const, text: 'Altitude illness can start from here. Go slowly.' }
  if (h < 5500) return { tone: 'care' as const, text: 'Sleep no more than 500 m higher each night.' }
  return { tone: 'high' as const, text: 'Climbing ground. Go with a guide and a plan to descend.' }
}

export default function AltitudeSlice() {
  const [h, setH] = useState(5364)
  const stage = useRef<HTMLDivElement>(null)
  const z = zone(h)
  const tip = advice(h)
  const near = useMemo(
    () => PLACES.filter((p) => p.slug && Math.abs(p.h - h) <= 350).sort((a, b) => Math.abs(a.h - h) - Math.abs(b.h - h)).slice(0, 3),
    [h],
  )
  const dT = Math.round(((h - 1400) * 6.5) / 1000)
  const match = PLACES.find((p) => p.h === h)

  const onMove = (e: React.PointerEvent) => {
    if (!stage.current || e.pointerType === 'touch') return
    const r = stage.current.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    stage.current.style.setProperty('--rx', `${16 - y * 10}deg`)
    stage.current.style.setProperty('--ry', `${-10 + x * 16}deg`)
  }
  const onLeave = () => {
    stage.current?.style.setProperty('--rx', '16deg')
    stage.current?.style.setProperty('--ry', '-10deg')
  }

  const layer = (z: number): CSSProperties => ({ transform: `translateZ(${z}px)` })

  return (
    <section aria-labelledby="slice-h" className="relative overflow-hidden bg-ink-950 py-12 text-white sm:py-16">
      <div className="container-px grid items-center gap-8 lg:grid-cols-[1.35fr_1fr] lg:gap-12">
        {/* ── The scene ── */}
        <div
          ref={stage}
          onPointerMove={onMove}
          onPointerLeave={onLeave}
          className="slice-stage relative mx-auto w-full max-w-3xl"
        >
          <div className="slice-scene relative aspect-[5/3] w-full">
            {/* sky */}
            <div aria-hidden className="absolute inset-0 overflow-hidden rounded-[28px] bg-gradient-to-b from-[#0b1d3a] via-[#284d7a] to-[#d9a46b]" style={layer(-36)} />
            {/* far range */}
            <svg aria-hidden viewBox="0 0 1000 600" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" style={layer(-18)}>
              <defs>
                <linearGradient id="slice-snow" x1="0" y1="40" x2="0" y2="360" gradientUnits="userSpaceOnUse">
                  <stop offset="0" stopColor="#ffffff" />
                  <stop offset="0.38" stopColor="#dfe8f3" />
                  <stop offset="0.7" stopColor="#7f95b4" />
                  <stop offset="1" stopColor="#3c5272" />
                </linearGradient>
              </defs>
              <path
                fill="url(#slice-snow)"
                d="M0 600 L0 430 L250 400 L380 330 L430 350 L500 260 L560 300 L620 190 L660 230 L710 140 L760 190 L800 120 L822 48 L850 120 L880 150 L920 105 L965 190 L1000 165 L1000 600 Z"
              />
            </svg>
            {/* middle hills */}
            <svg aria-hidden viewBox="0 0 1000 600" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" style={layer(0)}>
              <defs>
                <linearGradient id="slice-hills" x1="0" y1="280" x2="0" y2="600" gradientUnits="userSpaceOnUse">
                  <stop offset="0" stopColor="#3f7062" />
                  <stop offset="1" stopColor="#163029" />
                </linearGradient>
              </defs>
              <path
                fill="url(#slice-hills)"
                d="M0 600 L0 470 C90 456 150 440 210 418 C270 392 310 362 370 356 C430 340 470 300 525 312 C580 292 625 322 680 304 C740 286 790 336 850 330 L1000 372 L1000 600 Z"
              />
            </svg>
            {/* terai foreground */}
            <svg aria-hidden viewBox="0 0 1000 600" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" style={layer(22)}>
              <defs>
                <linearGradient id="slice-terai" x1="0" y1="440" x2="0" y2="600" gradientUnits="userSpaceOnUse">
                  <stop offset="0" stopColor="#8db35a" />
                  <stop offset="1" stopColor="#3d6531" />
                </linearGradient>
              </defs>
              <path
                fill="url(#slice-terai)"
                d="M0 600 L0 512 C180 508 290 503 370 492 C420 470 455 456 495 472 C560 502 700 522 1000 546 L1000 600 Z"
              />
            </svg>

            {/* landmarks */}
            <div className="absolute inset-0" style={layer(32)}>
              {LANDMARKS.map((m) => (
                <button
                  key={m.label}
                  type="button"
                  onClick={() => setH(m.h)}
                  className="absolute flex -translate-x-1 -translate-y-1/2 items-center gap-1.5 text-[10px] font-bold text-white/90 drop-shadow sm:text-[11px]"
                  style={{ left: `${m.x}%`, top: `${pct(m.h)}%` }}
                >
                  <span aria-hidden className="block h-2 w-2 shrink-0 rounded-full bg-white shadow-[0_0_0_3px_rgba(255,255,255,.25)]" />
                  <span className="whitespace-nowrap rounded-full bg-black/35 px-1.5 py-0.5">{m.label}</span>
                </button>
              ))}
            </div>

            {/* your height: a glowing plane across every layer */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 transition-[top] duration-500 ease-out"
              style={{ ...layer(40), top: `${pct(h)}%` }}
            >
              <div className="h-px w-full bg-brass-300 shadow-[0_0_14px_3px_rgba(216,188,130,.75)]" />
              <span className="absolute -top-4 right-2 rounded-full bg-brass-300 px-2.5 py-1 text-[12px] font-bold tabular-nums text-ink-900 shadow-lift">
                {fmt(h)}
              </span>
            </div>
          </div>
        </div>

        {/* ── The controls ── */}
        <div>
          <p className="mb-2 flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.18em] text-brass-300">
            <Mountain size={15} aria-hidden /> Altitude check
          </p>
          <h2 id="slice-h" className="h-luxe text-[30px] leading-tight sm:text-[38px]">How high is your trip?</h2>

          <label className="mt-5 block">
            <span className="sr-only">Pick a place</span>
            <select
              value={match?.name ?? ''}
              onChange={(e) => {
                const p = PLACES.find((x) => x.name === e.target.value)
                if (p) setH(p.h)
              }}
              className="min-h-12 w-full cursor-pointer rounded-full border border-white/15 bg-white/10 px-4 text-[15px] font-semibold text-white outline-none focus-visible:ring-2 focus-visible:ring-brass-300"
            >
              <option value="" className="text-ink-900">Pick a place…</option>
              {PLACES.map((p) => (
                <option key={p.name} value={p.name} className="text-ink-900">{p.name} · {fmt(p.h)}</option>
              ))}
            </select>
          </label>

          <label className="mt-4 block">
            <span className="sr-only">Height in metres</span>
            <input
              type="range"
              min={60}
              max={TOP}
              step={10}
              value={h}
              onChange={(e) => setH(Number(e.target.value))}
              className="slice-range w-full"
              aria-valuetext={fmt(h)}
            />
          </label>

          <dl className="mt-5 grid grid-cols-3 gap-2">
            <Stat icon={<Wind size={15} />} label="Oxygen" value={`${air(h)}%`} note="of sea-level air" />
            <Stat
              icon={<Thermometer size={15} />}
              label="Temp"
              value={Math.abs(dT) < 1 ? '≈ same' : `${dT > 0 ? '−' : '+'}${Math.abs(dT)}°C`}
              note={dT > 0 ? 'vs Kathmandu, roughly' : dT < 0 ? 'vs Kathmandu, roughly' : 'as Kathmandu'}
            />
            <Stat icon={<span lang="ne" className="font-deva text-[13px] leading-none">{z.ne}</span>} label="Zone" value={z.en} note="of Nepal" />
          </dl>

          <p
            className={cn(
              'mt-4 flex items-start gap-2 rounded-2xl px-4 py-3 text-[14px] font-semibold',
              tip.tone === 'ok' && 'bg-emerald-500/15 text-emerald-200',
              tip.tone === 'care' && 'bg-amber-500/15 text-amber-200',
              tip.tone === 'high' && 'bg-red-500/15 text-red-200',
            )}
            aria-live="polite"
          >
            {tip.tone === 'ok' ? <ShieldCheck size={18} className="mt-px shrink-0" aria-hidden /> : tip.tone === 'care' ? <ShieldAlert size={18} className="mt-px shrink-0" aria-hidden /> : <AlertTriangle size={18} className="mt-px shrink-0" aria-hidden />}
            {tip.text}
          </p>

          {near.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-2" aria-label="Places near this height">
              {near.map((p) => (
                <li key={p.slug}>
                  <Link to={`/destinations/${p.slug}`} className="inline-flex min-h-9 items-center rounded-full border border-white/15 px-3.5 text-[13px] font-semibold text-white/90 transition hover:border-brass-300 hover:text-white">
                    {p.name} · {fmt(p.h)}
                  </Link>
                </li>
              ))}
            </ul>
          )}

          <p className="mt-5 text-[11px] leading-relaxed text-white/45">
            Estimates from the standard atmosphere. Advice from the{' '}
            <a href={CDC} target="_blank" rel="noopener noreferrer" className="underline hover:text-white">CDC Yellow Book</a>.
          </p>
        </div>
      </div>
    </section>
  )
}

function Stat({ icon, label, value, note }: { icon: React.ReactNode; label: string; value: string; note: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3">
      <dt className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.1em] text-white/55">
        <span className="text-brass-300">{icon}</span>
        <span className="truncate">{label}</span>
      </dt>
      <dd className="mt-1.5">
        <span className="block text-[22px] font-bold tabular-nums leading-none sm:text-[26px]">{value}</span>
        <span className="mt-1 block text-[11px] text-white/50">{note}</span>
      </dd>
    </div>
  )
}
