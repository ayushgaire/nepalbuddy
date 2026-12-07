import { useMemo, useState } from 'react'
import { Star, MapPin } from 'lucide-react'
import { hotels } from '@/data/hotels'
import { cn } from '@/lib/utils'
import { categoryGradient } from '@/lib/images'
import SmartImage from '@/components/SmartImage'
import Seo from '@/components/Seo'
import BookingModal, { type BookingSubject } from '@/components/BookingModal'

const TIERS = ['All', 'Luxury', 'Boutique', 'Resort', 'Mid-range', 'Lodge'] as const

export default function HotelsPage() {
  const [tier, setTier] = useState<(typeof TIERS)[number]>('All')
  const [inquiry, setInquiry] = useState<BookingSubject | null>(null)
  const list = useMemo(
    () => (tier === 'All' ? hotels : hotels.filter((h) => h.tier === tier)),
    [tier],
  )

  return (
    <div className="pt-16">
      <Seo
        title="Hotels across Nepal"
        description="Heritage palaces, lakeside resorts and mountain lodges across Nepal — browse and enquire direct."
      />
      <PageHeader
        eyebrow="Where to stay"
        title="Hotels across Nepal"
        subtitle="Heritage palaces in Kathmandu, lakeside resorts in Pokhara and lodges high in the mountains."
      />
      <div className="container-px py-8">
        <div className="mb-6 flex flex-wrap gap-2">
          {TIERS.map((t) => (
            <button
              key={t}
              onClick={() => setTier(t)}
              className={cn(
                'rounded-full border px-4 py-2 text-sm font-semibold transition',
                tier === t ? 'border-brand-500 bg-brand-500 text-white' : 'border-ink-900/10 bg-white text-ink-600 hover:border-ink-900/25',
              )}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((h) => (
            <div key={h.slug} className="group overflow-hidden rounded-2xl border border-ink-900/[0.06] bg-white shadow-card transition hover:-translate-y-1 hover:shadow-lift">
              <div className="relative aspect-[16/10]">
                <SmartImage src={h.image} alt={h.name} gradient={categoryGradient('Heritage & Cities')} className="h-full w-full" />
                <span className="absolute left-3 top-3 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-white backdrop-blur">
                  {h.tier}
                </span>
                <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-amber-600 shadow-sm">
                  <Star size={12} className="fill-amber-500 text-amber-500" /> {h.rating.toFixed(1)}
                </span>
              </div>
              <div className="p-5">
                <h3 className="text-base font-bold text-ink-900">{h.name}</h3>
                <p className="mt-1 flex items-center gap-1 text-sm text-ink-400">
                  <MapPin size={13} /> {h.location}
                </p>
                {h.blurb && <p className="mt-2 text-[13px] leading-relaxed text-ink-500">{h.blurb}</p>}
                <div className="mt-4 flex items-center justify-between border-t border-ink-900/5 pt-4">
                  <span className="text-sm text-ink-500">
                    from <span className="text-base font-extrabold text-ink-900">${h.pricePerNight}</span>/night
                  </span>
                  <button
                    onClick={() => setInquiry({ kind: 'hotel', slug: h.slug, label: h.name })}
                    className="btn-outline px-4 py-2 text-sm"
                  >
                    Enquire
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
        <p className="mt-6 text-xs text-ink-400">
          Rates are approximate published prices and change by season. Book direct with the property.
        </p>
      </div>

      {inquiry && <BookingModal subject={inquiry} onClose={() => setInquiry(null)} />}
    </div>
  )
}

export function PageHeader({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle: string }) {
  return (
    <div className="border-b border-ink-900/[0.07] bg-white">
      <div className="container-px py-10">
        <p className="eyebrow mb-2">{eyebrow}</p>
        <h1 className="font-display text-3xl font-bold text-ink-900 sm:text-4xl">{title}</h1>
        <p className="mt-2 max-w-2xl text-ink-500">{subtitle}</p>
      </div>
    </div>
  )
}
