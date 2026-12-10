import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check } from 'lucide-react'
import AskNepalHero from '@/components/home/AskNepalHero'
import ConceptMap from '@/components/home/concepts/ConceptMap'
import ConceptRightNow from '@/components/home/concepts/ConceptRightNow'
import ConceptMood from '@/components/home/concepts/ConceptMood'
import ConceptPromise from '@/components/home/concepts/ConceptPromise'
import HeroCarousel from '@/components/home/HeroCarousel'
import { cn } from '@/lib/utils'

/* Dev-only comparison lab for the Phase 1 hero concepts. Registered only in DEV
   (see App.tsx) so it never ships to production. Concept A (Ask Nepal) is the
   confirmed live home hero; the earlier carousel hero is kept here (F) for
   reference so it stays viewable without shipping on the home page. */

type Concept = { id: string; name: string; note: string; render: () => JSX.Element; winner?: boolean }

const CONCEPTS: Concept[] = [
  { id: 'A', name: 'Ask Nepal', note: 'Natural-language ask → inline verified result board. Confirmed live home hero.', render: () => <AskNepalHero />, winner: true },
  { id: 'B', name: 'The Living Map', note: 'The hero is a data-driven map; every pin a real place.', render: () => <ConceptMap /> },
  { id: 'C', name: 'Nepal, right now', note: 'Honest live state — what’s in season this month.', render: () => <ConceptRightNow /> },
  { id: 'D', name: 'Travel by feeling', note: 'Mood-first tiles with verified counts.', render: () => <ConceptMood /> },
  { id: 'E', name: 'One promise, one photo', note: 'Radical restraint. Polish baseline.', render: () => <ConceptPromise /> },
  { id: 'F', name: 'Carousel (previous)', note: 'The earlier Pashupatinath/Everest carousel + marketplace search, with the cleaned SVG prayer-flag garland. Kept for reference; not the live hero.', render: () => <HeroCarousel /> },
]

export default function HeroLab() {
  const [active, setActive] = useState('A')
  const current = CONCEPTS.find((c) => c.id === active) ?? CONCEPTS[0]

  return (
    <div className="min-h-screen bg-paper">
      <header className="sticky top-0 z-50 border-b border-line bg-surface/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3 sm:px-6">
          <div className="mr-2">
            <p className="text-[11px] font-bold uppercase tracking-wide text-faint">Dev · Phase 1</p>
            <p className="text-[14px] font-bold text-ink">Hero concept lab</p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {CONCEPTS.map((c) => (
              <button
                key={c.id}
                onClick={() => setActive(c.id)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-bold transition',
                  active === c.id
                    ? 'bg-ink text-white'
                    : 'border border-line bg-surface text-ink hover:border-brand-500/40',
                )}
              >
                <span className="font-mono">{c.id}</span> {c.name}
                {c.winner && <Check size={13} className={active === c.id ? 'text-brand-400' : 'text-brand-600'} />}
              </button>
            ))}
          </div>
          <Link to="/" className="ml-auto text-[13px] font-bold text-brand-600 hover:text-brand-700">
            ← Live home
          </Link>
        </div>
        <div className="mx-auto max-w-7xl px-4 pb-2 sm:px-6">
          <p className="text-[12.5px] text-muted">
            <span className="font-bold text-ink">{current.id} · {current.name}.</span> {current.note}
          </p>
        </div>
      </header>

      <main key={current.id}>{current.render()}</main>
    </div>
  )
}
