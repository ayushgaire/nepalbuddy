import { photo } from '@/lib/images'
import { destinations } from '@/data/destinations'
import { useParallax } from '@/hooks/useParallax'
import SmartImage from '@/components/SmartImage'
import Reveal from '@/components/Reveal'

// Verifiable facts — no invented numbers.
const FACTS = [
  { value: '8', unit: 'of 14', label: 'of the highest mountains on Earth rise inside Nepal' },
  { value: '8,849', unit: 'm', label: 'the summit of Everest — the roof of the world' },
  { value: '4', unit: 'sites', label: 'UNESCO World Heritage sites, from Lumbini to Chitwan' },
  { value: `${destinations.length}+`, unit: 'mapped', label: 'journeys on NepalBuddy, with routes, permits & costs' },
]

export default function SignatureStats() {
  const bg = useParallax<HTMLDivElement>(0.16)
  return (
    <section className="relative overflow-hidden bg-ink-950 py-24 sm:py-32">
      <div ref={bg} className="absolute inset-0 scale-125 will-change-transform">
        <SmartImage src={photo('everest')} alt="" gradient="" className="h-full w-full opacity-45" />
      </div>
      <div className="absolute inset-0 bg-gradient-to-b from-ink-950 via-ink-950/75 to-ink-950" />

      <div className="container-px relative">
        <Reveal>
          <p className="kicker mb-5">
            <span className="h-px w-8 bg-brand-400" /> Why Nepal
          </p>
          <h2 className="font-display max-w-2xl text-balance text-4xl font-bold uppercase leading-[0.95] text-white sm:text-5xl lg:text-6xl">
            A land built for the <span className="text-gradient-warm">brave</span>
          </h2>
        </Reveal>

        <div className="mt-14 grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-4">
          {FACTS.map((f, i) => (
            <Reveal key={f.label} delay={i * 90}>
              <p className="font-display text-5xl font-bold leading-none text-gradient-warm sm:text-6xl">
                {f.value}
                <span className="ml-1.5 align-top text-base font-semibold text-brand-400">{f.unit}</span>
              </p>
              <p className="mt-3 max-w-[14rem] text-sm leading-relaxed text-white/60">{f.label}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
