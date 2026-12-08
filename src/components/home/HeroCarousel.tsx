import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Heart, MapPin } from 'lucide-react'
import { getDestination } from '@/data/destinations'
import type { Destination } from '@/data/types'
import { photo } from '@/lib/images'
import { useWishlist } from '@/context/WishlistContext'
import prayerFlags from '@/assets/illustrations/prayer-flags.webp'
import { cn } from '@/lib/utils'
import MarketplaceSearch from '@/components/home/MarketplaceSearch'

/* Nepal beyond the mountains: iconic peaks interleaved with the temples and
   heritage that define Kathmandu Valley. Everest Base Camp sits mid-list so it
   opens centred in the filmstrip, with peeks either side. */
const HERO_SLUGS = [
  'annapurna-circuit',
  'boudhanath-stupa',
  'pashupatinath-temple',
  'everest-base-camp',
  'bhaktapur-durbar-square',
  'langtang-valley',
]

const ITEMS: Destination[] = HERO_SLUGS.map(getDestination).filter(
  (d): d is Destination => Boolean(d),
)
const START = Math.max(0, ITEMS.findIndex((d) => d.slug === 'everest-base-camp'))

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true

export default function HeroCarousel() {
  const [active, setActive] = useState(START)
  const [paused, setPaused] = useState(false)
  const n = ITEMS.length

  const go = useCallback((i: number) => setActive(((i % n) + n) % n), [n])

  const pausedRef = useRef(paused)
  pausedRef.current = paused
  useEffect(() => {
    if (prefersReducedMotion()) return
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

  // Centre the active card within the filmstrip as it changes. We scroll the
  // strip's own horizontal axis only — never scrollIntoView — so auto-advance
  // can't yank the whole page back up to the hero once the reader has scrolled.
  const stripRef = useRef<HTMLDivElement>(null)
  const cardRefs = useRef<(HTMLDivElement | null)[]>([])
  useEffect(() => {
    const strip = stripRef.current
    const card = cardRefs.current[active]
    if (!strip || !card) return
    const raf = requestAnimationFrame(() => {
      const target = card.offsetLeft - (strip.clientWidth - card.offsetWidth) / 2
      strip.scrollTo({ left: Math.max(0, target), behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
    })
    return () => cancelAnimationFrame(raf)
  }, [active])

  if (n === 0) return null
  const cur = ITEMS[active]

  return (
    <>
      <section
        className="relative h-[64vh] min-h-[460px] w-full overflow-hidden bg-ink-950 lg:h-[92vh] lg:min-h-[640px] lg:max-h-[920px]"
        aria-roledescription="carousel"
        aria-label="Featured destinations in Nepal"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocusCapture={() => setPaused(true)}
        onBlurCapture={() => setPaused(false)}
      >
        {/* crossfading destination backgrounds — first paints eagerly, the rest lazily.
            Crop sits a touch higher on small screens so the subject stays in view. */}
        {ITEMS.map((dest, i) => (
          <img
            key={dest.slug}
            src={photo(dest.slug, 2200, 1300)}
            alt=""
            aria-hidden
            loading={i === START ? 'eager' : 'lazy'}
            decoding="async"
            className={cn(
              'absolute inset-0 h-full w-full object-cover object-[center_38%] transition-opacity duration-700 ease-out lg:object-center',
              i === active ? 'opacity-100' : 'opacity-0',
            )}
          />
        ))}

        {/* legibility: a soft, localized wash behind the copy keeps the photo vivid */}
        <div aria-hidden className="absolute inset-0 bg-black/20" />
        <div aria-hidden className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/35 to-transparent" />
        <div
          aria-hidden
          className="absolute inset-y-0 left-0 w-full bg-gradient-to-r from-black/70 via-black/25 to-transparent lg:w-[65%]"
        />

        {/* realistic prayer-flag strand at the white-header / photo seam, stretched
            edge to edge across the hero's full width with its natural proportions */}
        <img
          src={prayerFlags}
          alt=""
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-[4.25rem] z-20 h-auto w-full select-none"
        />

        {/* content: headline left, filmstrip right. Extra bottom padding on desktop
            shifts the centred block up so it clears the search panel that overlaps
            the lower hero from below. */}
        <div className="relative z-10 mx-auto flex h-full max-w-7xl items-start px-5 pb-6 pt-28 sm:px-8 lg:items-center lg:px-10 lg:pb-32 lg:pt-0">
          <div className="flex w-full flex-col gap-6 lg:flex-row lg:items-center lg:gap-10">
            {/* headline */}
            <div className="lg:w-[38%] lg:max-w-lg lg:shrink-0">
              <p className="mb-4 lg:mb-5">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-[12px] font-bold uppercase tracking-[0.18em] text-white backdrop-blur-sm">
                  <MapPin size={13} /> {cur.region}
                </span>
              </p>
              <h1
                className="text-balance text-4xl font-extrabold uppercase leading-[0.92] tracking-tight text-white drop-shadow-xl sm:text-6xl xl:text-7xl"
                style={{ fontFamily: 'Clash Display, Plus Jakarta Sans, sans-serif' }}
              >
                {cur.shortName ?? cur.name}
              </h1>
              <p className="mt-4 max-w-md text-[15px] font-medium leading-relaxed text-white/90 drop-shadow sm:mt-5 sm:text-[17px]">
                {cur.tagline ?? cur.summary}
              </p>
              <Link
                to={`/destinations/${cur.slug}`}
                className="group mt-6 inline-flex items-center gap-2.5 rounded-full bg-brand-500 px-7 py-3.5 text-[15px] font-bold text-white shadow-lg transition hover:bg-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black/30 active:scale-[0.98] active:bg-brand-700 sm:mt-8"
              >
                Explore
                <ArrowRight size={18} className="transition group-hover:translate-x-0.5" />
              </Link>
            </div>

            {/* filmstrip — desktop only; six cards fill the strip */}
            <div
              ref={stripRef}
              className="relative hidden items-center gap-3 overflow-visible py-2 lg:flex lg:min-w-0 lg:flex-1"
            >
              {ITEMS.map((dest, i) => (
                <FilmCard
                  key={dest.slug}
                  setRef={(el) => (cardRefs.current[i] = el)}
                  dest={dest}
                  active={i === active}
                  onSelect={() => go(i)}
                />
              ))}
            </div>
          </div>
        </div>

      </section>

      {/* desktop search panel — overlaps the lower hero from below (kept outside the
          hero's overflow-hidden so the suggestions dropdown isn't clipped). */}
      <div className="relative z-30 hidden lg:block">
        <div className="mx-auto -mt-28 max-w-5xl px-10">
          <MarketplaceSearch variant="desktop" />
        </div>
      </div>

      {/* mobile: search panel + the six destination cards as a 3×2 grid, on cream
          below the compact hero. Tapping a card updates the featured hero above. */}
      <div className="lg:hidden">
        <div className="mx-auto max-w-2xl px-4 sm:px-6">
          <div className="-mt-10 relative z-30">
            <MarketplaceSearch variant="mobile" />
          </div>

          <div className="mt-7">
            <h2 className="mb-3 text-[15px] font-extrabold text-[#16213b]">Featured destinations</h2>
            <ul className="grid grid-cols-3 gap-2.5">
              {ITEMS.map((dest, i) => (
                <li key={dest.slug}>
                  <GridCard dest={dest} active={i === active} onSelect={() => go(i)} />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </>
  )
}

const FilmCard = ({
  setRef,
  dest,
  active,
  onSelect,
}: {
  setRef: (el: HTMLDivElement | null) => void
  dest: Destination
  active: boolean
  onSelect: () => void
}) => {
  const { isSaved, toggle } = useWishlist()
  const saved = isSaved(dest.slug)
  return (
    <div
      ref={setRef}
      role="button"
      tabIndex={0}
      aria-label={`Show ${dest.shortName ?? dest.name}`}
      aria-current={active}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onSelect()
        }
      }}
      className={cn(
        'relative cursor-pointer overflow-hidden rounded-[1.6rem] transition-all duration-500 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-transparent',
        active
          ? 'h-[22rem] min-w-0 flex-[2.3] ring-2 ring-white lg:h-[23rem]'
          : 'h-[20rem] min-w-0 flex-[1] opacity-80 transition hover:opacity-100 lg:h-[21rem]',
      )}
    >
      <img
        src={photo(dest.slug, 720, 960)}
        alt={dest.name}
        className="h-full w-full object-cover"
        loading={active ? 'eager' : 'lazy'}
        decoding="async"
      />
      {active && (
        <>
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-black/5" />
          {/* Title + save sit at the bottom of the card, clear of the prayer-flag
              strand that drapes over the top of the hero. */}
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4">
            <p className="min-w-0 text-[17px] font-extrabold leading-tight text-white drop-shadow">
              {dest.shortName ?? dest.name}
            </p>
            <button
              onClick={(e) => {
                e.stopPropagation()
                toggle(dest.slug)
              }}
              aria-label={saved ? `Remove ${dest.name} from saved` : `Save ${dest.name}`}
              aria-pressed={saved}
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/90 text-ink-900 shadow transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-transparent active:scale-95"
            >
              <Heart size={16} className={saved ? 'fill-brand-500 text-brand-500' : ''} />
            </button>
          </div>
        </>
      )}
    </div>
  )
}

/* Compact grid card for the mobile "Featured destinations" 3×2 grid. */
const GridCard = ({
  dest,
  active,
  onSelect,
}: {
  dest: Destination
  active: boolean
  onSelect: () => void
}) => {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-current={active}
      aria-label={`Show ${dest.shortName ?? dest.name}`}
      className={cn(
        'relative block aspect-[4/5] w-full overflow-hidden rounded-2xl transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-1',
        active ? 'ring-2 ring-brand-500' : 'opacity-90',
      )}
    >
      <img
        src={photo(dest.slug, 320, 400)}
        alt={dest.name}
        loading="lazy"
        decoding="async"
        className="h-full w-full object-cover"
      />
      {active && (
        <>
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
          <span className="absolute inset-x-1.5 bottom-1.5 text-[11px] font-extrabold leading-tight text-white drop-shadow">
            {dest.shortName ?? dest.name}
          </span>
        </>
      )}
    </button>
  )
}
