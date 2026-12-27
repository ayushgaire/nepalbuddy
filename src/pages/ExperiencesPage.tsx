import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BadgeCheck, Clock, MapPin, RefreshCw, Compass } from 'lucide-react'
import Seo from '@/components/Seo'
import SmartImage from '@/components/SmartImage'
import ReportError from '@/components/ReportError'
import ListYourBusiness from '@/components/business/ListYourBusiness'
import AvailabilityBadge from '@/components/experiences/AvailabilityBadge'
import { PageHeader } from '@/components/layout/PageHeader'
import { ROUTE_META } from '@/lib/routeMeta'
import {
  listPublishedExperiences, availabilityOf, formatPrice, formatDuration, type Experience,
} from '@/lib/experiences'

const COVER_FALLBACK = 'linear-gradient(135deg, #e8d9cc 0%, #cbb6a3 55%, #b7c4c0 100%)'

type State =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; items: Experience[] }

export default function ExperiencesPage() {
  const [state, setState] = useState<State>({ status: 'loading' })

  async function load() {
    setState({ status: 'loading' })
    try {
      setState({ status: 'ready', items: await listPublishedExperiences() })
    } catch {
      setState({ status: 'error' })
    }
  }
  useEffect(() => {
    void load()
  }, [])

  return (
    <div className="pt-16">
      <Seo {...ROUTE_META['/experiences']} />
      <PageHeader image="/images/ghorepani-poon-hill.jpg" position="50% 45%"
        eyebrow="Book with verified operators"
        title={<>Experiences &amp; <em>tours</em></>}
        subtitle="Treks, tours and activities run by licensed Nepali operators — with the real dates and prices they publish. You request direct; no payment is taken here."
      />
      <div className="container-px py-8">
        {state.status === 'loading' && <SkeletonGrid />}

        {state.status === 'error' && (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
            <span>We couldn’t load experiences just now.</span>
            <button onClick={load} className="inline-flex items-center gap-1.5 font-semibold">
              <RefreshCw size={14} /> Try again
            </button>
          </div>
        )}

        {state.status === 'ready' && state.items.length === 0 && <EmptyState />}

        {state.status === 'ready' && state.items.length > 0 && (
          <>
            <p role="status" className="mb-4 text-sm font-medium text-ink-600">
              {state.items.length} {state.items.length === 1 ? 'experience' : 'experiences'} from verified operators
            </p>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {state.items.map((e) => (
                <ExperienceCard key={e.id} e={e} />
              ))}
            </div>
          </>
        )}

        <p className="mt-6 text-xs leading-relaxed text-ink-500">
          Dates, prices and seats are published by each operator and shown as given. A request is an enquiry,
          not a confirmed booking — the operator confirms availability and arranges any payment directly.
          NepalBuddy takes no payment.
        </p>
        <div className="mt-2"><ReportError context="Experiences" /></div>
        <ListYourBusiness />
      </div>
    </div>
  )
}

function ExperienceCard({ e }: { e: Experience }) {
  const a = availabilityOf(e)
  return (
    <Link
      to={`/experiences/${e.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-ink-900/[0.07] bg-white shadow-card transition hover:shadow-lift"
    >
      <div className="relative aspect-[16/10] overflow-hidden">
        <SmartImage
          src={e.cover_url ?? ''}
          alt=""
          gradient={COVER_FALLBACK}
          className="h-full w-full"
          imgClassName="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
        />
        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold capitalize text-ink-700 backdrop-blur">
          {e.type}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h2 className="font-bold leading-tight text-ink-900">{e.title}</h2>
        <p className="mt-1 inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink-700">
          {e.provider.name}
          <span className="inline-flex items-center gap-0.5 text-emerald-700" title="Verified operator">
            <BadgeCheck size={13} aria-hidden /> <span className="sr-only">Verified operator</span>
          </span>
        </p>
        <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[13px] text-ink-500">
          {e.location && <span className="inline-flex items-center gap-1"><MapPin size={13} /> {e.location}</span>}
          {e.duration_days && <span className="inline-flex items-center gap-1"><Clock size={13} /> {formatDuration(e.duration_days)}</span>}
        </div>
        {e.summary && <p className="mt-2 line-clamp-2 text-[14px] leading-snug text-ink-600">{e.summary}</p>}
        <div className="mt-auto pt-3">
          <AvailabilityBadge a={a} />
          <p className="mt-2 text-sm text-ink-700">
            <span className="text-ink-400">from</span>{' '}
            <span className="font-bold text-ink-900">{formatPrice(e.currency, a.fromCents)}</span>{' '}
            <span className="text-[13px] text-ink-400">{e.pricing_unit.replace('_', ' ')}</span>
          </p>
        </div>
      </div>
    </Link>
  )
}

function SkeletonGrid() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-hidden>
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="overflow-hidden rounded-2xl border border-ink-900/[0.07] bg-white">
          <div className="aspect-[16/10] animate-pulse bg-ink-900/5" />
          <div className="space-y-2 p-4">
            <div className="h-4 w-3/4 animate-pulse rounded bg-ink-900/5" />
            <div className="h-3 w-1/2 animate-pulse rounded bg-ink-900/5" />
            <div className="h-6 w-2/3 animate-pulse rounded-full bg-ink-900/5" />
          </div>
        </div>
      ))}
    </div>
  )
}

function EmptyState() {
  return (
    <div className="break-words rounded-2xl border border-dashed border-ink-900/15 bg-white p-8 text-center sm:p-12">
      <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-brand-50 text-brand-600">
        <Compass size={24} aria-hidden />
      </span>
      <p className="mt-4 text-[15px] font-semibold text-ink-900">No operator experiences published yet</p>
      <p className="mx-auto mt-1 max-w-md text-sm text-ink-600">
        Verified local operators are being onboarded. In the meantime, explore treks and places to stay, or
        list your own business to be among the first.
      </p>
      <div className="mt-5 flex flex-wrap justify-center gap-3">
        <Link to="/explore" className="btn-primary text-sm">Explore places</Link>
        <Link to="/activities" className="btn-outline text-sm">Things to do</Link>
      </div>
    </div>
  )
}
