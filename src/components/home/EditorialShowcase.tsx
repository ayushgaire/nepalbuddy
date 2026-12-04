import { Link } from 'react-router-dom'
import { ArrowRight, Clock, Mountain, Gauge, Wallet, MapPin } from 'lucide-react'
import { getDestination } from '@/data/destinations'
import { categoryGradient } from '@/lib/images'
import { cn } from '@/lib/utils'
import SmartImage from '@/components/SmartImage'
import WishlistButton from '@/components/WishlistButton'
import Reveal from '@/components/Reveal'

const SLUGS = ['everest-base-camp', 'annapurna-base-camp', 'manaslu-circuit', 'langtang-valley']

export default function EditorialShowcase() {
  const items = SLUGS.map(getDestination).filter(Boolean)
  if (items.length === 0) return null

  return (
    <section className="bg-ink-950 py-20 sm:py-28">
      <div className="container-px">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="kicker mb-5">
              <span className="h-px w-8 bg-brand-400" /> The great treks
            </p>
            <h2 className="font-display max-w-2xl text-balance text-4xl font-bold uppercase leading-[0.95] text-white sm:text-5xl lg:text-6xl">
              Trails worth <span className="text-gradient-warm">crossing the world for</span>
            </h2>
          </div>
          <Link
            to="/explore?cat=Treks"
            className="group inline-flex items-center gap-1.5 text-sm font-semibold text-white/70 transition hover:text-white"
          >
            All treks <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div className="mt-16 space-y-20 lg:space-y-28">
          {items.map((d, i) => {
            const dest = d!
            const flip = i % 2 === 1
            const chips = [
              dest.durationDays && { icon: Clock, text: dest.durationDays },
              dest.maxAltitude && { icon: Mountain, text: dest.maxAltitude },
              dest.difficulty && { icon: Gauge, text: dest.difficulty },
              (dest.costPerDayMin || dest.costPerDayMax) && {
                icon: Wallet,
                text: `$${dest.costPerDayMin}–$${dest.costPerDayMax}/day`,
              },
            ].filter(Boolean) as { icon: typeof Clock; text: string }[]

            return (
              <div key={dest.slug} className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
                {/* Image */}
                <Reveal className={cn('relative', flip && 'lg:order-2')}>
                  <Link
                    to={`/destinations/${dest.slug}`}
                    className="group relative block aspect-[4/3] overflow-hidden rounded-[2rem] border border-white/10"
                  >
                    <SmartImage
                      src={dest.image}
                      alt={dest.name}
                      gradient={categoryGradient(dest.category)}
                      className="h-full w-full"
                      imgClassName="transition-transform duration-[1.3s] group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink-950/60 via-transparent to-transparent" />
                    <WishlistButton slug={dest.slug} className="absolute right-4 top-4 h-10 w-10" />
                    <span className="pointer-events-none absolute bottom-5 left-5 font-display text-7xl font-bold leading-none text-white/20">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                  </Link>
                </Reveal>

                {/* Copy */}
                <Reveal delay={120} className={cn(flip && 'lg:order-1')}>
                  <p className="flex items-center gap-1.5 text-sm font-semibold text-brand-400">
                    <MapPin size={14} /> {dest.region}
                  </p>
                  <h3 className="mt-2 font-display text-3xl font-bold uppercase leading-[0.95] text-white sm:text-4xl">
                    {dest.name}
                  </h3>
                  <p className="mt-4 max-w-md text-[15px] leading-relaxed text-white/65">{dest.summary}</p>

                  {chips.length > 0 && (
                    <div className="mt-6 flex flex-wrap gap-2">
                      {chips.map((c) => (
                        <span
                          key={c.text}
                          className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-white/75"
                        >
                          <c.icon size={13} className="text-brand-400" /> {c.text}
                        </span>
                      ))}
                    </div>
                  )}

                  <Link to={`/destinations/${dest.slug}`} className="btn-primary mt-7 px-6 py-3">
                    Explore the route <ArrowRight size={17} />
                  </Link>
                </Reveal>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
