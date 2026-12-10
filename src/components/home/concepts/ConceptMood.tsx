import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { destinations } from '@/data/destinations'
import type { Category } from '@/data/types'

/* ── Concept D · "Travel by feeling" ──
   Replaces "where" with "how do you want to feel". Each mood is a tactile photo
   tile with a real verified count. A different discovery model — vibe-first,
   immersive. Picking a mood opens the matching verified set (real filters). */

type MoodDef = {
  key: string
  title: string
  copy: string
  img: string
  to: string
  match: (d: (typeof destinations)[number]) => boolean
}

const cat = (c: Category) => (d: (typeof destinations)[number]) => d.category === c

const MOODS: MoodDef[] = [
  { key: 'peaceful', title: 'Peaceful', copy: 'Still water, slow days', img: 'phewa-lake', to: '/explore?cat=Lakes', match: cat('Lakes') },
  { key: 'high', title: 'High & wild', copy: 'Big passes, thin air', img: 'everest-base-camp', to: '/explore?cat=Treks', match: cat('Treks') },
  { key: 'sacred', title: 'Sacred', copy: 'Temples & monasteries', img: 'boudhanath-stupa', to: '/explore?cat=Religious%20Sites', match: cat('Religious Sites') },
  { key: 'cultural', title: 'Cultural', copy: 'Old cities & courtyards', img: 'bhaktapur-durbar-square', to: '/explore?cat=Heritage%20%26%20Cities', match: cat('Heritage & Cities') },
  { key: 'wildlife', title: 'Wildlife', copy: 'Jungle, rhino, tiger', img: 'chitwan-national-park', to: '/explore?cat=Wildlife%20%26%20Safari', match: cat('Wildlife & Safari') },
  { key: 'offgrid', title: 'Off-grid', copy: 'Lesser-known corners', img: 'upper-mustang', to: '/explore?gem=1', match: (d) => Boolean(d.gem) },
]

export default function ConceptMood() {
  const counts = useMemo(
    () => Object.fromEntries(MOODS.map((m) => [m.key, destinations.filter(m.match).length])),
    [],
  )
  return (
    <section className="bg-paper" aria-label="Travel by feeling">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="mb-8 max-w-xl">
          <h1
            className="text-balance text-[clamp(2.1rem,4.5vw,3.25rem)] font-semibold leading-[1.04] text-ink"
            style={{ fontFamily: 'Clash Display, Plus Jakarta Sans, sans-serif' }}
          >
            How do you want Nepal to feel?
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-muted">
            Start from a feeling, not a map pin. Every set is real, verified places.
          </p>
        </div>

        <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
          {MOODS.map((m) => (
            <li key={m.key}>
              <Link
                to={m.to}
                className="group relative block aspect-[4/5] overflow-hidden rounded-token-lg sm:aspect-[3/2]"
              >
                <img
                  src={`/images/${m.img}.jpg`}
                  alt=""
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.05]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/25 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4">
                  <h2 className="text-[22px] font-bold leading-none text-white" style={{ fontFamily: 'Clash Display, sans-serif' }}>
                    {m.title}
                  </h2>
                  <p className="mt-1 text-[13px] text-white/80">{m.copy}</p>
                  <p className="mt-2 inline-block rounded-full bg-white/90 px-2 py-0.5 text-[11px] font-bold text-ink">
                    {counts[m.key]} verified places
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
