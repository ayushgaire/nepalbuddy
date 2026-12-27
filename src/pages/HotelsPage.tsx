import { PageHeader } from '@/components/layout/PageHeader'
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { hotels } from '@/data/hotels'
import type { Hotel, StayCategory } from '@/data/types'
import { CatalogSearch, CatalogSelect } from '@/components/CatalogFields'
import { categoryGradient, photo } from '@/lib/images'
import SmartImage from '@/components/SmartImage'
import Seo from '@/components/Seo'
import { ROUTE_META } from '@/lib/routeMeta'
import BookingActions from '@/components/listings/BookingActions'
import ListYourBusiness from '@/components/business/ListYourBusiness'
import ReportError from '@/components/ReportError'
import PlaceLine from '@/components/listings/PlaceLine'

const CATEGORIES: ('All' | StayCategory)[] = [
  'All',
  'Luxury & resorts',
  'Boutique & heritage',
  'Mid-range & regional',
  'Lodges & camps',
  'Homestays',
]

/* Where you sleep follows where you go: stays grouped by the area of the trip. */
const AREAS = [
  { id: 'kathmandu', label: 'Kathmandu Valley', photo: 'kathmandu-durbar-square', match: /kathmandu|lalitpur|bhaktapur|nagarkot|dhulikhel|thamel/i },
  { id: 'pokhara', label: 'Pokhara & Annapurna', photo: 'phewa-lake', match: /pokhara|bandipur|jomsom|mustang|manang|annapurna|kaski/i },
  { id: 'jungle', label: 'Jungle & Terai', photo: 'chitwan-national-park', match: /chitwan|bardiya|kanchanpur|kailali|sunsari/i },
  { id: 'south', label: 'Lumbini & Janakpur', photo: 'lumbini', match: /lumbini|janakpur/i },
  { id: 'hills', label: 'Far east & west hills', photo: 'ilam', match: /ilam|mugu|rara/i },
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
  const query = params.get('q') ?? ''
  const writeQuery = (v: string) => {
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

  return (
    <div className="pt-16">
      <Seo {...ROUTE_META['/hotels']} />
      <PageHeader
        title={<>Stays across <em>Nepal</em></>}
        subtitle="Find a place to stay and contact the property directly."
      />
      <div className="container-px py-6">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-[2fr_1fr_1fr] md:gap-5">
          <CatalogSearch label="Search stays" placeholder="Property or town" value={query} onChange={writeQuery} />
          <CatalogSelect label="Area" value={area} onChange={(v) => setArea((v || null) as AreaId | null)}>
            <option value="">All areas</option>
            {AREAS.map((a) => (
              <option key={a.id} value={a.id}>{a.label} ({hotels.filter((h) => areaOf(h.location) === a.id).length})</option>
            ))}
          </CatalogSelect>
          <CatalogSelect label="Stay type" value={category} onChange={(v) => setCategory(v as typeof category)}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c === 'All' ? 'All stays' : c} ({c === 'All' ? hotels.length : hotels.filter((h) => h.category === c).length})
              </option>
            ))}
          </CatalogSelect>
        </div>
        <p role="status" className="my-5 text-sm font-medium text-muted">
          {list.length} {list.length === 1 ? 'stay' : 'stays'}
          {area && <> · {AREAS.find((a) => a.id === area)?.label ?? area}</>}
          {category !== 'All' && <> · {category}</>}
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
                    setParams({}, { replace: true })
                  }}
                  className="rounded-full bg-ink-900 px-4 py-2 text-[13px] font-bold text-white hover:bg-brand-600"
                >
                  Show all stays
                </button>
              )}
            </div>
          </div>
        ) : (
        <div className="space-y-8">
          {AREAS.filter((a) => list.some((h) => areaOf(h.location) === a.id)).map((a) => {
            const group = list.filter((h) => areaOf(h.location) === a.id)
            return (
              <section key={a.id} aria-labelledby={`area-${a.id}`}>
                <div className="relative mb-5 h-32 overflow-hidden rounded-2xl sm:h-40">
                  <SmartImage
                    src={photo(a.photo)}
                    alt=""
                    gradient={categoryGradient('Heritage & Cities')}
                    sizes="(max-width: 640px) 100vw, 1200px"
                    className="h-full w-full"
                    imgClassName="absolute inset-0"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/30 to-transparent" />
                  <h2 id={`area-${a.id}`} className="absolute bottom-5 left-5 text-3xl font-medium tracking-tight text-white sm:left-7 sm:text-4xl">
                    {a.label} <span className="font-sans text-[14px] font-semibold opacity-80">{group.length}</span>
                  </h2>
                </div>
                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                  {group.map((h) => <StayRow key={h.slug} h={h} />)}
                </div>
              </section>
            )
          })}
        </div>
        )}

        <p className="mt-6 text-xs leading-relaxed text-ink-500">
          Details are provider-published and were checked on each property's own site in December 2026. Providers confirm prices, availability, and reservations.
          Any payment is arranged with the property.
        </p>
        <div className="mt-2"><ReportError context="Hotels" /></div>

        <ListYourBusiness />
      </div>
    </div>
  )
}

function StayRow({ h }: { h: Hotel }) {
  return (
    <article
      id={h.slug}
      className="flex scroll-mt-24 flex-col rounded-2xl border border-line bg-white p-5 sm:p-6"
    >
      <div className="flex flex-col-reverse items-start gap-1">
        <h3 className="text-xl font-semibold leading-tight tracking-tight text-ink-900">{h.name}</h3>
        <span className="text-xs font-medium text-muted">{h.category}</span>
      </div>
      <PlaceLine location={h.location} className="mt-1" />
      <p className="mb-5 mt-3 text-[15px] leading-relaxed text-muted">{h.description}</p>
      <div className="mt-auto border-t border-ink-900/10 pt-3">
        <BookingActions
          kind="hotel"
          slug={h.slug}
          info={h}
          name={h.name}
        />
      </div>
    </article>
  )
}
