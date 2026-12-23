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
import ReportError from '@/components/ReportError'

const CATEGORIES: ('All' | StayCategory)[] = [
  'All',
  'Luxury & resorts',
  'Boutique & heritage',
  'Mid-range & regional',
  'Lodges & camps',
]

/* Where you sleep follows where you go: stays grouped by the area of the trip. */
const AREAS = [
  { id: 'kathmandu', label: 'Kathmandu Valley', match: /kathmandu|lalitpur|bhaktapur|nagarkot|dhulikhel|thamel/i },
  { id: 'pokhara', label: 'Pokhara & Annapurna', match: /pokhara|bandipur|jomsom|mustang|manang/i },
  { id: 'jungle', label: 'Jungle & Terai', match: /chitwan|bardiya|kanchanpur|kailali|sunsari/i },
  { id: 'south', label: 'Lumbini & Janakpur', match: /lumbini|janakpur/i },
  { id: 'hills', label: 'Far east & west hills', match: /ilam|mugu|rara/i },
] as const
type AreaId = (typeof AREAS)[number]['id']
const areaOf = (location: string): AreaId | undefined => AREAS.find((a) => a.match.test(location))?.id

export default function HotelsPage() {
  const [params, setParams] = useSearchParams()
  const [category, setCategory] = useState<'All' | StayCategory>('All')
  const area = (params.get('area') as AreaId | null) ?? null
  const setArea = (a: AreaId | null) => {
    const next = new URLSearchParams(params)
    if (a) next.set('area', a)
    else next.delete('area')
    setParams(next, { replace: true })
  }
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
      if (area && areaOf(h.location) !== area) return false
      if (q && !`${h.name} ${h.location} ${h.category} ${h.description}`.toLowerCase().includes(q)) return false
      return true
    })
  }, [category, query, area])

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
        subtitle="Find heritage hotels, lakeside stays and mountain lodges. Book or enquire directly with the property."
      />
      <div className="container-px py-8">
        <div className="mb-4 flex h-12 max-w-xl items-center gap-2 rounded-full border border-ink-900/10 bg-white pl-4 pr-1 focus-within:border-brand-400 focus-within:ring-2 focus-within:ring-brand-500/20">
          <SearchIcon size={18} className="shrink-0 text-ink-400" />
          <input
            value={query}
            onChange={(e) => writeQuery(e.target.value)}
            placeholder="Search by name, city or type"
            aria-label="Search stays"
            className="min-w-0 flex-1 bg-transparent focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => writeQuery('')}
              aria-label="Clear search"
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-ink-500 hover:bg-ink-900/5 hover:text-ink-900"
            >
              <X size={15} />
            </button>
          )}
        </div>

        <div role="group" aria-label="Area" className="mb-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] sm:flex-wrap">
          <button
            type="button"
            aria-pressed={!area}
            onClick={() => setArea(null)}
            className={cn('shrink-0 whitespace-nowrap rounded-full border px-3 py-2 text-[13px] font-semibold transition sm:px-4 sm:text-sm', !area ? 'border-ink-900 bg-ink-900 text-white' : 'border-ink-900/10 bg-white text-ink-600 hover:border-ink-900/25')}
          >
            Everywhere
          </button>
          {AREAS.map((a) => (
            <button
              key={a.id}
              type="button"
              aria-pressed={area === a.id}
              onClick={() => setArea(area === a.id ? null : a.id)}
              className={cn('shrink-0 whitespace-nowrap rounded-full border px-3 py-2 text-[13px] font-semibold transition sm:px-4 sm:text-sm', area === a.id ? 'border-ink-900 bg-ink-900 text-white' : 'border-ink-900/10 bg-white text-ink-600 hover:border-ink-900/25')}
            >
              {a.label} <span className="font-normal opacity-70">{hotels.filter((h) => areaOf(h.location) === a.id).length}</span>
            </button>
          ))}
        </div>
        <div role="group" aria-label="Stay category" className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              aria-pressed={category === c}
              onClick={() => setCategory(c)}
              className={cn(
                'rounded-full border px-3 py-2 text-[13px] font-semibold transition sm:px-4 sm:text-sm',
                category === c
                  ? 'border-brand-500 bg-brand-500 text-white'
                  : 'border-ink-900/10 bg-white text-ink-600 hover:border-ink-900/25',
              )}
            >
              {c}
            </button>
          ))}
        </div>

        <p role="status" className="my-4 text-sm font-medium text-ink-600">
          {list.length} {list.length === 1 ? 'stay' : 'stays'}
        </p>
        {list.length === 0 ? (
          <div className="break-words rounded-2xl border border-dashed border-ink-900/15 p-6 text-center sm:p-10">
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
              {(category !== 'All' || area) && (
                <button
                  onClick={() => {
                    setCategory('All')
                    setArea(null)
                    writeQuery('')
                  }}
                  className="rounded-full bg-ink-900 px-4 py-2 text-[13px] font-bold text-white hover:bg-brand-600"
                >
                  Show all stays
                </button>
              )}
            </div>
          </div>
        ) : (
        <div className="grid gap-4 min-[480px]:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {list.map((h) => (
            <div
              key={h.slug}
              id={h.slug}
              className="group row-span-3 grid scroll-mt-24 grid-rows-subgrid gap-0 overflow-hidden rounded-2xl border border-ink-900/[0.06] bg-white shadow-card transition hover:-translate-y-1 hover:shadow-lift"
            >
              <div className="relative aspect-[2/1] overflow-hidden min-[480px]:aspect-[16/10]">
                <SmartImage
                  src={h.image}
                  alt={h.imageIsArea ? `${h.location} — area view` : h.name}
                  gradient={categoryGradient('Heritage & Cities')}
                  className="h-full w-full"
                  imgClassName="absolute inset-0 transition-transform duration-700 group-hover:scale-105"
                />
                <span className="absolute left-3 top-3 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-white backdrop-blur">
                  {h.category}
                </span>
                {h.imageIsArea && (
                  <span className="absolute bottom-3 left-3 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur">
                    Area view
                  </span>
                )}
              </div>
              <div className="p-4 sm:p-5">
                <h2 className="font-bold leading-tight text-ink-900">{h.name}</h2>
                <p className="mt-1 flex items-center gap-1 text-sm text-ink-500">
                  <MapPin size={13} className="shrink-0" /> {h.location}
                </p>
                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink-600 sm:line-clamp-none">{h.description}</p>
              </div>
              <div className="mx-4 border-t border-ink-900/10 py-4 sm:mx-5">
                <BookingActions
                  kind="hotel"
                  slug={h.slug}
                  info={h}
                  name={h.name}
                  label={h.bookingAction === 'Request a stay' ? 'Request on provider website' : h.bookingAction}
                />
              </div>
            </div>
          ))}
        </div>
        )}

        <p className="mt-6 text-xs leading-relaxed text-ink-500">
          Details are provider-published and were checked on 7 December 2026. Providers confirm prices, availability, and reservations.
          Any payment is arranged with the property.
        </p>
        <div className="mt-2"><ReportError context="Hotels" /></div>

        <SectionCallout
          title="List your property on NepalBuddy"
          buttonLabel="Email our listings team"
          href={PROPERTY_MAILTO}
        >
          Run a hotel, lodge, resort, or homestay in Nepal? Email us your property name, location, and
          a link where guests can learn more. Our team reviews submissions before they go live.
        </SectionCallout>
      </div>
    </div>
  )
}

const PROPERTY_MAILTO =
  'mailto:team@codyza.com' +
  '?subject=NepalBuddy%20property%20listing%20enquiry' +
  '&body=' +
  encodeURIComponent(
    'Property name:\n' +
      'Property type (hotel, lodge, resort, homestay):\n' +
      'Town or district:\n' +
      'Website, map, or booking link:\n' +
      'Contact name (optional):\n',
  )

export function PageHeader({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle: string }) {
  return (
    <div className="relative overflow-hidden border-b border-line bg-white">
      <div className="nb-contour pointer-events-none absolute inset-0" aria-hidden />
      <div className="container-px relative py-12 sm:py-14">
        <p className="eyebrow-luxe mb-3">{eyebrow}</p>
        <h1 className="h-luxe text-[32px] leading-tight text-ink-900 sm:text-[42px]">{title}</h1>
        <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-muted">{subtitle}</p>
      </div>
    </div>
  )
}
