import { Link } from 'react-router-dom'
import { TrendingUp, MapPin, ArrowUpRight, ArrowRight } from 'lucide-react'
import { getDestination } from '@/data/destinations'
import { categoryGradient } from '@/lib/images'
import SmartImage from '@/components/SmartImage'
import WishlistButton from '@/components/WishlistButton'
import Reveal from '@/components/Reveal'

// Trending places right now — all backed by real photography.
const TRENDING = [
  'everest-base-camp',
  'pokhara',
  'annapurna-base-camp',
  'pashupatinath-temple',
  'chitwan-national-park',
  'phewa-lake',
  'muktinath',
]

export default function Trending() {
  const items = TRENDING.map(getDestination).filter(Boolean)
  if (items.length === 0) return null
  const [hero, ...rest] = items

  return (
    <section className="bg-ink-950 py-20 sm:py-28">
      <div className="container-px">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="kicker mb-5">
              <span className="h-px w-8 bg-brand-400" /> Trending now
            </p>
            <h2 className="font-display max-w-2xl text-balance text-4xl font-bold uppercase leading-[0.95] text-white sm:text-5xl lg:text-6xl">
              Where everyone's <span className="text-gradient-warm">heading</span>
            </h2>
          </div>
          <Link
            to="/explore"
            className="group inline-flex items-center gap-1.5 text-sm font-semibold text-white/70 transition hover:text-white"
          >
            Browse all <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        <Reveal className="mt-12 grid gap-4 lg:grid-cols-4 lg:grid-rows-2">
          {/* Big feature */}
          <Link
            to={`/destinations/${hero!.slug}`}
            className="group relative col-span-2 row-span-2 min-h-[320px] overflow-hidden rounded-3xl border border-white/10 lg:min-h-[480px]"
          >
            <SmartImage
              src={hero!.image}
              alt={hero!.name}
              gradient={categoryGradient(hero!.category)}
              className="absolute inset-0 h-full w-full"
              imgClassName="transition-transform duration-[1.3s] group-hover:scale-105"
              eager
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-black/10" />
            <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-brand-500 px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-white shadow-lg">
              <TrendingUp size={13} /> #1 Trending
            </span>
            <WishlistButton slug={hero!.slug} className="absolute right-4 top-4 h-10 w-10" />
            <div className="absolute inset-x-0 bottom-0 p-6">
              <p className="flex items-center gap-1.5 text-sm font-medium text-white/80">
                <MapPin size={14} /> {hero!.region}
              </p>
              <h3 className="mt-1 font-display text-3xl font-bold leading-tight text-white">{hero!.name}</h3>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-white/75">{hero!.summary}</p>
            </div>
          </Link>

          {/* Smaller tiles */}
          {rest.slice(0, 4).map((d, i) => (
            <Link
              key={d!.slug}
              to={`/destinations/${d!.slug}`}
              className="group relative min-h-[150px] overflow-hidden rounded-3xl border border-white/10 lg:min-h-[232px]"
            >
              <SmartImage
                src={d!.image}
                alt={d!.name}
                gradient={categoryGradient(d!.category)}
                className="absolute inset-0 h-full w-full"
                imgClassName="transition-transform duration-[1.3s] group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
              <span className="absolute left-3 top-3 grid h-7 w-7 place-items-center rounded-full bg-black/50 text-xs font-bold text-white backdrop-blur">
                {i + 2}
              </span>
              <ArrowUpRight
                size={18}
                className="absolute right-3 top-3 text-white/80 opacity-0 transition group-hover:opacity-100"
              />
              <div className="absolute inset-x-0 bottom-0 p-4">
                <p className="text-[11px] font-medium text-white/70">{d!.region}</p>
                <h3 className="mt-0.5 font-display text-[16px] font-bold leading-tight text-white">
                  {d!.shortName ?? d!.name}
                </h3>
              </div>
            </Link>
          ))}
        </Reveal>
      </div>
    </section>
  )
}
