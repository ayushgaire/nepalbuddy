import { useRef, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Box } from 'lucide-react'
import { cn } from '@/lib/utils'

/* "Nepal in 3D": the country's three belts as a tilted, interactive block
   model — jungle plains, middle hills, high Himalaya — rising south to north.
   Heights are stylised (not to scale) so the plains stay visible; the real
   figures sit under the model. Pure CSS 3D, no WebGL, no extra download.

   Sources (checked 23 Dec 2026):
   - Nepal Tourism Board, Geography: https://ntb.gov.np/plan-your-trip/about-nepal/geography
   - Wikipedia, Geography of Nepal: https://en.wikipedia.org/wiki/Geography_of_Nepal
   Everest 8,848.86 m per the joint Nepal–China announcement of 8 Dec 2020. */

type BeltId = 'terai' | 'hills' | 'himal'

interface Belt {
  id: BeltId
  name: string
  ne: string
  range: string
  share: string
  picks: string
  to: string
  cta: string
  /** Stylised model height (px) and colours. */
  h: number
  front: string
  top: string
  side: string
}

const BELTS: Belt[] = [
  {
    id: 'terai', name: 'Terai plains', ne: 'तराई', range: 'about 60–300 m', share: '17% of the land',
    picks: 'Rhino and tiger country in Chitwan and Bardiya, Lumbini, Janakpur.',
    to: `/explore?cat=${encodeURIComponent('Wildlife & Safari')}`, cta: 'Jungle & wildlife',
    h: 34, front: '#4f7a3a', top: '#7fa65a', side: '#3e6230',
  },
  {
    id: 'hills', name: 'Middle hills', ne: 'पहाड', range: 'about 600–3,500 m', share: '68% of the land',
    picks: 'Kathmandu’s old towns, Pokhara’s lakes, Bandipur, Ilam’s tea gardens.',
    to: `/explore?cat=${encodeURIComponent('Heritage & Cities')}`, cta: 'Old towns & cities',
    h: 92, front: '#a8693a', top: '#c98d55', side: '#86522c',
  },
  {
    id: 'himal', name: 'High Himalaya', ne: 'हिमाल', range: '3,000 m to 8,848.86 m', share: '15% of the land',
    picks: 'Everest, Annapurna, Manaslu, Mustang’s desert valleys.',
    to: `/explore?cat=${encodeURIComponent('Treks')}`, cta: 'Mountains & treks',
    h: 170, front: '#5b6a80', top: '#eef2f6', side: '#465366',
  },
]

const W = 104 // block width (px)
const D = 120 // block depth (px)

function Block({ belt, active, onPick }: { belt: Belt; active: boolean; onPick: () => void }) {
  const face = (style: CSSProperties) => (
    <span aria-hidden className="absolute left-1/2 top-1/2 block" style={style} />
  )
  const H = belt.h
  return (
    <button
      type="button"
      onClick={onPick}
      onFocus={onPick}
      aria-pressed={active}
      aria-label={`${belt.name}, ${belt.range}`}
      className="nb3d-block relative focus-visible:outline-none"
      style={{ width: W, height: H, transform: `translateY(${active ? -14 : 0}px)` }}
    >
      {/* front */}
      {face({ width: W, height: H, marginLeft: -W / 2, marginTop: -H / 2, background: belt.front, transform: `translateZ(${D / 2}px)` })}
      {/* back */}
      {face({ width: W, height: H, marginLeft: -W / 2, marginTop: -H / 2, background: belt.side, transform: `rotateY(180deg) translateZ(${D / 2}px)` })}
      {/* right */}
      {face({ width: D, height: H, marginLeft: -D / 2, marginTop: -H / 2, background: belt.side, transform: `rotateY(90deg) translateZ(${W / 2}px)` })}
      {/* left */}
      {face({ width: D, height: H, marginLeft: -D / 2, marginTop: -H / 2, background: belt.side, transform: `rotateY(-90deg) translateZ(${W / 2}px)` })}
      {/* top */}
      {face({
        width: W, height: D, marginLeft: -W / 2, marginTop: -D / 2, transform: `rotateX(90deg) translateZ(${H / 2}px)`,
        background: belt.id === 'himal'
          ? 'linear-gradient(135deg,#ffffff 0%,#e6ecf3 55%,#b9c6d6 100%)'
          : belt.top,
        boxShadow: active ? 'inset 0 0 0 3px #b08a4f' : undefined,
      })}
    </button>
  )
}

export default function NepalIn3D() {
  const [pick, setPick] = useState<BeltId>('himal')
  const stage = useRef<HTMLDivElement>(null)
  const belt = BELTS.find((b) => b.id === pick)!

  // Gentle parallax: the model leans toward the pointer (skipped on touch).
  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || !stage.current) return
    const r = stage.current.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    stage.current.style.setProperty('--ry', `${-34 + x * 16}deg`)
    stage.current.style.setProperty('--rx', `${-18 - y * 8}deg`)
  }

  return (
    <section aria-labelledby="nepal3d-h" className="relative overflow-hidden bg-ink-950 py-14 text-white sm:py-20">
      <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-brand-500/20 blur-3xl" />
      <div className="container-px relative grid items-center gap-10 lg:grid-cols-2">
        <div>
          <p className="mb-3 flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.24em] text-brass-300">
            <Box size={15} aria-hidden /> Nepal in 3D
          </p>
          <h2 id="nepal3d-h" className="h-luxe text-[34px] leading-[1.04] sm:text-[46px]">
            From about 60&nbsp;m to <span className="whitespace-nowrap text-brass-300">8,849&nbsp;m</span>, in 150–250&nbsp;km.
          </h2>
          <p className="mt-3 max-w-md text-[15px] text-white/75">Three worlds stacked side by side. Tap one.</p>

          <div role="tablist" aria-label="Nepal's three belts" className="mt-6 flex flex-wrap gap-2">
            {BELTS.map((b) => (
              <button
                key={b.id}
                role="tab"
                type="button"
                aria-selected={pick === b.id}
                onClick={() => setPick(b.id)}
                className={cn(
                  'inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold transition',
                  pick === b.id ? 'bg-white text-ink' : 'bg-white/10 text-white ring-1 ring-white/15 hover:bg-white/15',
                )}
              >
                <span lang="ne" className="font-deva text-[15px]">{b.ne}</span> {b.name}
              </button>
            ))}
          </div>

          <div role="tabpanel" aria-live="polite" className="mt-5 rounded-token-xl bg-white/5 p-5 ring-1 ring-white/10">
            <p className="text-[13px] font-semibold text-brass-300">
              {belt.range} · {belt.share}
            </p>
            <p className="mt-1.5 text-[15px] leading-relaxed text-white/90">{belt.picks}</p>
            <Link to={belt.to} className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-white hover:text-brass-300">
              {belt.cta} <ArrowRight size={16} />
            </Link>
          </div>
        </div>

        {/* The model */}
        <div
          ref={stage}
          onPointerMove={onMove}
          className="nb3d-stage relative mx-auto grid h-[300px] w-full max-w-[520px] place-items-center sm:h-[360px]"
        >
          <div className="nb3d-scene flex items-end gap-0">
            {BELTS.map((b) => (
              <Block key={b.id} belt={b} active={pick === b.id} onPick={() => setPick(b.id)} />
            ))}
          </div>
          <span className="absolute bottom-2 left-0 text-[11px] text-white/45">South · India border</span>
          <span className="absolute bottom-2 right-0 text-[11px] text-white/45">North · Tibet border</span>
          <span className="absolute right-0 top-0 text-[11px] text-white/45">Heights not to scale</span>
        </div>
      </div>
      <p className="container-px relative mt-8 text-[11px] text-white/45">
        Figures from the{' '}
        <a className="underline hover:text-white" href="https://ntb.gov.np/plan-your-trip/about-nepal/geography" target="_blank" rel="noopener noreferrer">
          Nepal Tourism Board
        </a>{' '}
        and{' '}
        <a className="underline hover:text-white" href="https://en.wikipedia.org/wiki/Geography_of_Nepal" target="_blank" rel="noopener noreferrer">
          Geography of Nepal
        </a>
        . Everest height per the 2020 Nepal–China survey.
      </p>
    </section>
  )
}
