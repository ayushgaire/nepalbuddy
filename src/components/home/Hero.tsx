import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Search, ChevronDown, MapPin } from 'lucide-react'
import type { Destination } from '@/data/types'
import { categoryGradient } from '@/lib/images'
import { cn } from '@/lib/utils'
import { useParallax } from '@/hooks/useParallax'
import SmartImage from '@/components/SmartImage'

const ROTATE_MS = 6500

export default function Hero({ slides }: { slides: Destination[] }) {
  const [active, setActive] = useState(0)
  const [query, setQuery] = useState('')
  const navigate = useNavigate()
  const timer = useRef<ReturnType<typeof setInterval>>()
  const bgRef = useParallax<HTMLDivElement>(0.12)

  useEffect(() => {
    timer.current = setInterval(() => setActive((i) => (i + 1) % slides.length), ROTATE_MS)
    return () => clearInterval(timer.current)
  }, [slides.length])

  function select(i: number) {
    setActive(i)
    clearInterval(timer.current)
    timer.current = setInterval(() => setActive((p) => (p + 1) % slides.length), ROTATE_MS)
  }

  const current = slides[active]

  function onSearch(e: React.FormEvent) {
    e.preventDefault()
    navigate(`/search?q=${encodeURIComponent(query)}`)
  }

  return (
    <section className="relative h-[100svh] min-h-[620px] w-full overflow-hidden bg-ink-950 text-white">
      {/* Parallax image stack */}
      <div ref={bgRef} className="absolute inset-0 scale-[1.15] will-change-transform">
        {slides.map((s, i) => (
          <div
            key={s.slug}
            className="absolute inset-0 transition-opacity duration-[1300ms] ease-out"
            style={{ opacity: i === active ? 1 : 0 }}
          >
            <SmartImage
              src={s.image}
              alt={s.name}
              gradient={categoryGradient(s.category)}
              className="h-full w-full"
              imgClassName="animate-ken-burns"
              eager={i === 0}
            />
          </div>
        ))}
      </div>

      {/* Cinematic scrims + vignette */}
      <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/35 to-ink-950/40" />
      <div className="absolute inset-0 bg-gradient-to-r from-ink-950/85 via-ink-950/10 to-transparent" />
      <div className="pointer-events-none absolute inset-0 shadow-[inset_0_0_220px_70px_rgba(5,5,8,0.7)]" />

      {/* Content */}
      <div className="container-px relative flex h-full flex-col pt-16">
        <div className="flex flex-1 items-end pb-6">
          <div className="max-w-3xl animate-fade-up">
            <p className="kicker mb-5">
              <span className="h-px w-8 bg-brand-400" />
              Featured journey
              <span className="inline-flex items-center gap-1 text-white/55">
                <MapPin size={12} /> {current.region}
              </span>
            </p>
            <h1 className="font-display text-[clamp(2.75rem,8.5vw,7rem)] font-bold uppercase leading-[0.9] tracking-tight">
              <span className="text-gradient-warm">{current.shortName ?? current.name}</span>
            </h1>
            <p className="mt-6 max-w-xl text-pretty text-[15px] leading-relaxed text-white/75 sm:text-base">
              {current.summary}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to={`/destinations/${current.slug}`} className="btn-primary px-7 py-3.5 text-[15px]">
                Explore this journey <ArrowRight size={18} />
              </Link>
              <Link
                to="/plan"
                className="btn rounded-full border border-white/20 px-6 py-3.5 text-[15px] font-semibold text-white/90 backdrop-blur-sm transition hover:border-white/40 hover:bg-white/5"
              >
                Plan your trip
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom control bar */}
        <div className="relative z-10 flex flex-col gap-5 border-t border-white/10 py-5 lg:flex-row lg:items-center lg:justify-between">
          <form
            onSubmit={onSearch}
            className="flex w-full max-w-xl items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] p-1.5 pl-4 backdrop-blur-md transition focus-within:border-white/35"
          >
            <Search size={18} className="shrink-0 text-white/55" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Everest, a 1-day hike, a safari…"
              aria-label="Search destinations, treks, temples and activities"
              className="min-w-0 flex-1 bg-transparent px-1 text-[15px] text-white placeholder:text-white/45 focus:outline-none"
            />
            <button type="submit" className="btn-primary shrink-0 px-5 py-2.5 text-sm">
              Search
            </button>
          </form>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              {slides.map((s, i) => {
                const isActive = i === active
                return (
                  <button
                    key={s.slug}
                    onClick={() => select(i)}
                    aria-label={`Show ${s.name}`}
                    className={cn(
                      'relative h-1.5 overflow-hidden rounded-full transition-all duration-500',
                      isActive ? 'w-10 bg-white/25' : 'w-1.5 bg-white/30 hover:bg-white/55',
                    )}
                  >
                    {isActive && (
                      <span
                        key={active}
                        className="absolute inset-y-0 left-0 rounded-full bg-brand-500"
                        style={{ animation: `heroprog ${ROTATE_MS}ms linear forwards` }}
                      />
                    )}
                  </button>
                )
              })}
            </div>
            <span className="font-mono text-xs text-white/45">
              {String(active + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
            </span>
          </div>
        </div>
      </div>

      {/* Scroll cue */}
      <div className="pointer-events-none absolute bottom-24 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1 text-white/50 lg:flex">
        <span className="text-[10px] font-semibold uppercase tracking-[0.3em]">Scroll</span>
        <ChevronDown size={16} className="animate-scroll-cue" />
      </div>

      <style>{`@keyframes heroprog{from{width:0}to{width:100%}}`}</style>
    </section>
  )
}
