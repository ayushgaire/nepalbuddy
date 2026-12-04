import { useEffect, useRef, useState } from 'react'
import { categoryGradient, photo } from '@/lib/images'
import { cn } from '@/lib/utils'
import SmartImage from '@/components/SmartImage'

const STEPS = [
  {
    n: '01',
    title: 'Land in Kathmandu',
    body: 'Temples, momos and a last gear run through Thamel. We line up your permits and TIMS card so nothing slows you down.',
    img: photo('pashupatinath-temple'),
    cat: 'Religious Sites' as const,
  },
  {
    n: '02',
    title: 'Reach the trailhead',
    body: 'A mountain flight to Lukla or the drive to Pokhara. The road ends, the trail begins, and the Himalaya fills the windshield.',
    img: photo('pokhara'),
    cat: 'Lakes' as const,
  },
  {
    n: '03',
    title: 'Walk into the range',
    body: 'Suspension bridges, prayer flags and tea-house nights. You climb slowly, acclimatise, and watch the peaks grow closer each day.',
    img: photo('manaslu-circuit'),
    cat: 'Treks' as const,
  },
  {
    n: '04',
    title: 'Stand beneath the giants',
    body: 'Base camp. Sunrise on an 8,000-metre wall. The moment the whole trip was built around — and the walk back down with it in your chest.',
    img: photo('everest-base-camp'),
    cat: 'Treks' as const,
  },
]

export default function JourneyScroll() {
  const [active, setActive] = useState(0)
  const stepRefs = useRef<(HTMLDivElement | null)[]>([])

  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const mid = window.innerHeight / 2
      let best = 0
      let bestDist = Infinity
      stepRefs.current.forEach((el, i) => {
        if (!el) return
        const rect = el.getBoundingClientRect()
        const dist = Math.abs(rect.top + rect.height / 2 - mid)
        if (dist < bestDist) {
          bestDist = dist
          best = i
        }
      })
      setActive(best)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <section className="relative bg-ink-950 py-20 sm:py-28">
      <div className="container-px">
        <p className="kicker mb-5">
          <span className="h-px w-8 bg-brand-400" /> How a trip unfolds
        </p>
        <h2 className="font-display max-w-2xl text-balance text-4xl font-bold uppercase leading-[0.95] text-white sm:text-5xl lg:text-6xl">
          From the city to the <span className="text-gradient-warm">summit</span>
        </h2>

        <div className="mt-14 grid gap-10 lg:grid-cols-2 lg:gap-16">
          {/* Sticky visual (desktop) */}
          <div className="hidden lg:block">
            <div className="sticky top-24 h-[66vh] overflow-hidden rounded-[2rem] border border-white/10">
              {STEPS.map((s, i) => (
                <div
                  key={s.n}
                  className="absolute inset-0 transition-opacity duration-700"
                  style={{ opacity: i === active ? 1 : 0 }}
                >
                  <SmartImage src={s.img} alt={s.title} gradient={categoryGradient(s.cat)} className="h-full w-full" imgClassName="animate-ken-burns" />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink-950/90 via-transparent to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-8">
                    <span className="font-display text-7xl font-bold text-white/15">{s.n}</span>
                    <h3 className="-mt-4 font-display text-3xl font-bold text-white">{s.title}</h3>
                  </div>
                </div>
              ))}
              {/* progress rail */}
              <div className="absolute right-5 top-5 flex flex-col gap-1.5">
                {STEPS.map((s, i) => (
                  <span
                    key={s.n}
                    className={cn('h-6 w-1 rounded-full transition-all', i === active ? 'bg-brand-500' : 'bg-white/25')}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Steps */}
          <div>
            {STEPS.map((s, i) => (
              <div
                key={s.n}
                ref={(el) => (stepRefs.current[i] = el)}
                className={cn(
                  'border-l-2 py-10 pl-6 transition-colors duration-500 lg:min-h-[52vh] lg:py-16',
                  i === active ? 'border-brand-500' : 'border-white/10',
                )}
              >
                {/* inline image on mobile */}
                <div className="mb-5 overflow-hidden rounded-2xl lg:hidden">
                  <SmartImage src={s.img} alt={s.title} gradient={categoryGradient(s.cat)} className="aspect-[4/3] w-full" />
                </div>
                <span
                  className={cn(
                    'font-display text-5xl font-bold transition-colors duration-500',
                    i === active ? 'text-gradient-warm' : 'text-white/20',
                  )}
                >
                  {s.n}
                </span>
                <h3 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">{s.title}</h3>
                <p className="mt-3 max-w-md text-[15px] leading-relaxed text-white/60">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
