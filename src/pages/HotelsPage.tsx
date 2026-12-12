import ProviderBooking, { HOTEL_TYPES } from '@/components/listings/ProviderBooking'
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { MapPin, Search as SearchIcon, X } from 'lucide-react'
import { hotels } from '@/data/hotels'
import type { StayCategory } from '@/data/types'
import { cn } from '@/lib/utils'
import { categoryGradient } from '@/lib/images'
import { useHashHighlight } from '@/lib/useHashHighlight'
import SmartImage from '@/components/SmartImage'
import Seo from '@/components/Seo'
import BookingActions from '@/components/listings/BookingActions'
import SectionCallout from '@/components/listings/SectionCallout'

const CATEGORIES: ('All' | StayCategory)[] = [
  'All',
  'Luxury & resorts',
  'Boutique & heritage',
  'Mid-range & regional',
  'Lodges & camps',
]

export default function HotelsPage() {
  const [params, setParams] = useSearchParams()
  const [category, setCategory] = useState<'All' | StayCategory>('All')
  const [query, setQuery] = useState(params.get('q') ?? '')
  useEffect(() => setQuery(params.get('q') ?? ''), [params])
  const writeQuery = (v: string) => {
    setQuery(v)
    const next = new URLSearchParams(params)
    if (v) next.set('q', v)
    else next.delete('q')
    setParams(next, { replace: true })
  }

  const list = useMemo(() => {
    const q = query.trim().toLowerCase()
    return hotels.filter((h) => {
      if (category !== 'All' && h.category !== category) return false
      if (q && !`${h.name} ${h.location} ${h.category} ${h.description}`.toLowerCase().includes(q)) return false
      return true
    })
  }, [category, query])

  useHashHighlight([list.length])

  return (
    <div className="pt-16">
      <Seo
        title="Where to stay in Nepal"
        description="Heritage palaces, boutique houses, mountain lodges and wildlife camps across Nepal, with official booking and enquiry links."
      />
      <PageHeader
        eyebrow="Where to stay"
        title="Stays across Nepal"
        subtitle="Heritage luxury in Kathmandu, lakeside boutiques in Pokhara, and lodges and wildlife camps across the hills and Terai. Find an official booking page or contact the property directly."
      />
      <div className="container-px py-8">
        <ProviderBooking types={HOTEL_TYPES} />
        <div className="mb-5 flex max-w-xl items-center gap-2 rounded-full border border-ink-900/10 bg-[#faf8f5] px-4 py-2.5 focus-within:border-brand-400 focus-within:ring-2 focus-within:ring-brand-500/20">
          <SearchIcon size={18} className="shrink-0 text-ink-400" />
          <input
            value={query}
            onChange={(e) => writeQuery(e.target.value)}
            placeholder="Search stays — name, city, “lodge”, “Pokhara”…"
            aria-label="Search stays"
            className="min-w-0 flex-1 bg-transparent text-[15px] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => writeQuery('')}
              aria-label="Clear search"
              className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-ink-400 hover:bg-ink-900/5 hover:text-ink-900"
            >
              <X size={15} />
            </button>
          )}
        </div>

        <div className="mb-6 flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={cn(
                'rounded-full border px-4 py-2 text-sm font-semibold transition',
                category === c
                  ? 'border-brand-500 bg-brand-500 text-white'
                  : 'border-ink-900/10 bg-white text-ink-600 hover:border-ink-900/25',
              )}
            >
              {c}
            </button>
          ))}
        </div>

        {list.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-ink-900/15 p-10 text-center">
            <p className="text-[15px] font-semibold text-ink-900">
              {query.trim() ? <>No stays matched “{query.trim()}”.</> : 'No stays in this category.'}
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {query.trim() && (
                <button
                  onClick={() => writeQuery('')}
                  className="rounded-full border border-ink-900/15 bg-white px-4 py-2 text-[13px] font-bold text-ink-700 hover:border-ink-900/30"
                >
                  Clear search
                </button>
              )}
              {category !== 'All' && (
                <button
                  onClick={() => setCategory('All')}
                  className="rounded-full bg-ink-900 px-4 py-2 text-[13px] font-bold text-white hover:bg-brand-600"
                >
                  Show all stays
                </button>
              )}
            </div>
          </div>
        ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
          {list.map((h) => (
            <div
              key={h.slug}
              id={h.slug}
              className="group flex scroll-mt-24 flex-col overflow-hidden rounded-2xl border border-ink-900/[0.06] bg-white shadow-card transition hover:-translate-y-1 hover:shadow-lift"
            >
              <div className="relative aspect-[16/10]">
                <SmartImage
                  src={h.image}
                  alt={h.name}
                  gradient={categoryGradient('Heritage & Cities')}
                  className="h-full w-full"
                  imgClassName="transition-transform duration-700 group-hover:scale-105"
                />
                <span className="absolute left-3 top-3 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-white backdrop-blur">
                  {h.category}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-3 sm:p-5">
                <h3 className="text-[15px] font-bold leading-tight text-ink-900 sm:text-base">{h.name}</h3>
                <p className="mt-1 flex items-center gap-1 text-[13px] text-ink-400 sm:text-sm">
                  <MapPin size={13} className="shrink-0" /> {h.location}
                </p>
                <p className="mt-2 line-clamp-3 text-[13px] leading-relaxed text-ink-500 sm:line-clamp-none">{h.description}</p>
                <div className="mt-4 border-t border-ink-900/5 pt-4 [margin-top:auto]">
                  <BookingActions
                    info={h}
                    name={h.name}
                    label={h.bookingAction ?? (h.bookingKind === 'book' ? 'Open booking page' : 'Contact property')}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
        )}

        <p className="mt-6 text-xs text-ink-400">
          Details are provider-published and were checked on 7 December 2026. The property confirms prices, availability, and reservations.
          Any payment is arranged with the property.
        </p>

        <SectionCallout
          title="List your property on NepalBuddy"
          buttonLabel="Email us about your property"
          href="mailto:team@codyza.com?subject=List%20my%20property%20on%20NepalBuddy"
        >
          Run a hotel, resort, lodge, or homestay in Nepal? Email{' '}
          <a href="mailto:team@codyza.com" className="font-semibold text-brand-600 hover:underline">
            team@codyza.com
          </a>{' '}
          if you'd like your property featured. Include your property name, location, and official booking link.
        </SectionCallout>
      </div>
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
