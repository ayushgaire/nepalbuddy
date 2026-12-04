import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Heart, Mountain, Clock } from 'lucide-react'
import { getDestination } from '@/data/destinations'
import type { Destination } from '@/data/types'
import { photo } from '@/lib/images'
import { useWishlist } from '@/context/WishlistContext'
import PrayerGarland from '@/components/PrayerGarland'
import { cn } from '@/lib/utils'

/* The six marquee treks — Nepal's most-walked routes. `img` can override the
   background/card photo per slide where a trek's own asset isn't a scenic shot. */
const HERO: { slug: string; img?: string }[] = [
  { slug: 'everest-base-camp' },
  { slug: 'everest-three-passes' },
  { slug: 'annapurna-circuit' },
  { slug: 'manaslu-circuit' },
  { slug: 'annapurna-base-camp' },
  { slug: 'langtang-valley' },
]

type Item = { dest: Destination; img: string }
const ITEMS: Item[] = HERO.map(({ slug, img }) => {
  const dest = getDestination(slug)
  return dest ? { dest, img: img ?? slug } : null
}).filter((x): x is Item => Boolean(x))

const pad = (n: number) => String(n).padStart(2, '0')

export default function HeroCarousel() {
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const n = ITEMS.length

  const go = useCallback((i: number) => setActive(((i % n) + n) % n), [n])

  const pausedRef = useRef(paused)
  pausedRef.current = paused
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const id = setInterval(() => {
      if (!pausedRef.current) setActive((a) => (a + 1) % n)
    }, 7000)
    return () => clearInterval(id)
  }, [n])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') go(active + 1)
      if (e.key === 'ArrowLeft') go(active - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [active, go])

  if (n === 0) return null
  const cur = ITEMS[active].dest

  return (
    <section
      className="relative h-[92vh] min-h-[620px] max-h-[900px] w-full overflow-hidden bg-ink-950"
      aria-roledescription="carousel"
      aria-label="Featured treks in Nepal"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      {/* crossfading mountain backgrounds */}
      {ITEMS.map((it, i) => (
        <img
          key={it.dest.slug}
          src={photo(it.img, 2000, 1200)}
          alt=""
          aria-hidden
          className={cn(
            'absolute inset-0 h-full w-full object-cover transition-opacity duration-[1200ms] ease-out',
            i === active ? 'opacity-100' : 'opacity-0',
          )}
        />
      ))}

      {/* legibility scrims — keep the nav (top) and headline (left) readable on any photo */}
      <div aria-hidden className="absolute inset-0 bg-black/25" />
      <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/45 to-transparent" />
      <div aria-hidden className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-black/75 to-transparent" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black/60 to-transparent" />

      {/* prayer-flag garland strung across the top, left → right, under the nav */}
      <PrayerGarland
        className="pointer-events-none absolute inset-x-0 top-[3.6rem] z-30 h-auto w-full max-h-[2.75rem] select-none"
        count={46}
        from={{ x: 16, y: 10 }}
        to={{ x: 1984, y: 10 }}
        sag={7}
        viewBox="0 0 2000 60"
      />

      {/* vertical progress dots */}
      <div className="absolute left-3 top-1/2 z-20 hidden -translate-y-1/2 flex-col items-center gap-2.5 sm:left-6 sm:flex">
        {ITEMS.map((it, i) => (
          <button
            key={it.dest.slug}
            onClick={() => go(i)}
            aria-label={`Show ${it.dest.shortName ?? it.dest.name}`}
            aria-current={i === active}
            className={cn(
              'w-1.5 rounded-full transition-all duration-300',
              i === active ? 'h-7 bg-brand-500' : 'h-1.5 bg-white/40 hover:bg-white/70',
            )}
          />
        ))}
      </div>

      {/* content */}
      <div className="relative z-10 mx-auto flex h-full max-w-7xl items-center px-5 sm:px-8 lg:px-10">
        <div className="grid w-full items-center gap-8 lg:grid-cols-[1.05fr_auto]">
          {/* left: the pitch */}
          <div className="max-w-xl pt-16">
            <p className="mb-5 flex flex-wrap items-center gap-2 text-[12px] font-bold uppercase tracking-[0.18em] text-white/85">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 backdrop-blur-sm">
                <Mountain size={13} /> {cur.region}
              </span>
              {cur.durationDays && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 backdrop-blur-sm">
                  <Clock size={13} /> {cur.durationDays}
                </span>
              )}
            </p>
            <h1
              className="text-balance text-5xl font-extrabold uppercase leading-[0.92] tracking-tight text-white drop-shadow-lg sm:text-6xl xl:text-7xl"
              style={{ fontFamily: 'Clash Display, Plus Jakarta Sans, sans-serif' }}
            >
              {cur.shortName ?? cur.name}
            </h1>
            <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-white/90 drop-shadow sm:text-[16px]">
              {cur.summary}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-5">
              <Link
                to={`/destinations/${cur.slug}`}
                className="group inline-flex items-center gap-3 rounded-full bg-brand-500 py-2 pl-6 pr-2 text-[15px] font-bold text-white shadow-lg transition hover:bg-brand-600"
              >
                Explore
                <span className="grid h-9 w-9 place-items-center rounded-full bg-white text-brand-600 transition group-hover:translate-x-0.5">
                  <ArrowRight size={18} />
                </span>
              </Link>
              <span className="text-[15px] font-semibold tabular-nums tracking-wider text-white/85">
                {pad(active + 1)} <span className="text-white/40">/</span> {pad(n)}
              </span>
            </div>
          </div>

          {/* right: filmstrip of featured treks */}
          <div className="hidden items-stretch gap-3 justify-self-end lg:flex">
            {ITEMS.map((it, i) => (
              <FilmCard key={it.dest.slug} dest={it.dest} img={it.img} active={i === active} onSelect={() => go(i)} />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function FilmCard({
  dest,
  img,
  active,
  onSelect,
}: {
  dest: Destination
  img: string
  active: boolean
  onSelect: () => void
}) {
  const { isSaved, toggle } = useWishlist()
  const saved = isSaved(dest.slug)
  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={`Show ${dest.shortName ?? dest.name}`}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onSelect()
        }
      }}
      className={cn(
        'relative shrink-0 cursor-pointer overflow-hidden rounded-2xl transition-all duration-500 ease-out',
        active
          ? 'h-[22rem] w-56 ring-2 ring-white'
          : 'h-80 w-16 opacity-70 hover:w-20 hover:opacity-100',
      )}
    >
      <img
        src={photo(img, 640, 960)}
        alt={dest.name}
        className="h-full w-full object-cover"
        loading="lazy"
      />
      {active && (
        <>
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-black/5" />
          <button
            onClick={(e) => {
              e.stopPropagation()
              toggle(dest.slug)
            }}
            aria-label={saved ? `Remove ${dest.name} from saved` : `Save ${dest.name}`}
            aria-pressed={saved}
            className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-ink-900 shadow transition hover:bg-white"
          >
            <Heart size={16} className={saved ? 'fill-brand-500 text-brand-500' : ''} />
          </button>
          <div className="absolute inset-x-0 bottom-0 p-4 text-left">
            <p className="text-[15px] font-bold leading-tight text-white">
              {dest.shortName ?? dest.name}
            </p>
            <p className="mt-0.5 text-[12px] text-white/75">{dest.region}</p>
          </div>
        </>
      )}
    </div>
  )
}
