import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import Seo from '@/components/Seo'
import { ARRIVAL_CHECKED_ISO, ARRIVAL_STAGES } from '@/data/arrival'

const checked = '2026-12-17'
const landHimalayan = 'https://landhimalayan.com/kathmandu-to-pokhara-tourist-bus/'
const heritage = 'https://ntb.gov.np/en/plan-your-trip/before-you-come/heritage-site-entry-fees'
const parks = 'https://ntb.gov.np/en/plan-your-trip/before-you-come/park-entry-fees'

const prices = [
  {
    title: 'Kathmandu to Pokhara tourist bus',
    kind: 'Operator-published · one way per person',
    rates: [{ label: 'Land Himalayan · 2×2 sofa', amount: 1300 }, { label: 'Land Himalayan · 2×1 luxury sofa', amount: 1600 }],
    sources: [{ name: 'Land Himalayan', url: landHimalayan }],
  },
  {
    title: 'Boudhanath Stupa admission',
    kind: 'Official fee · per person',
    rates: [{ label: 'Foreign visitors', amount: 400 }, { label: 'SAARC visitors', amount: 100 }, { label: 'Nepali visitors', amount: 0 }],
    sources: [{ name: 'Nepal Tourism Board heritage fees', url: heritage }],
  },
  {
    title: 'Chitwan National Park admission',
    kind: 'Official fee · per person, per entry',
    rates: [{ label: 'Foreign visitors', amount: 2000 }, { label: 'SAARC visitors', amount: 1000 }, { label: 'Nepali visitors', amount: 150 }],
    sources: [{ name: 'Nepal Tourism Board park fees', url: parks }],
  },
  {
    title: 'Tourist SIM and eSIM',
    kind: 'Operator-published · per plan · fair use applies',
    rates: [{ label: 'Ncell · 7 days', amount: 595 }, { label: 'Ncell · 14 days', amount: 995 }, { label: 'Ncell · 28 days', amount: 1995 }],
    sources: [{ name: 'Ncell tourist SIM plans', url: 'https://www.ncell.com.np/en/individual/tourist-sim' }],
  },
]

function Source({ url, children }: { url: string; children: string }) {
  return <a href={url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm font-semibold underline underline-offset-2">{children} <ArrowUpRight size={13} /></a>
}

function Reviewed({ date }: { date: string }) {
  return <p className="mt-2 text-xs text-muted">Sources checked <time dateTime={date}>{new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(date))}</time>.</p>
}

export default function TravelGuidePage({ mode }: { mode: 'arrival' | 'prices' }) {
  const isArrival = mode === 'arrival'
  const title = isArrival ? 'First day in Nepal' : 'What things cost'
  const description = isArrival
    ? 'A short arrival checklist for Tribhuvan International Airport in Kathmandu.'
    : 'Published fares and entry fees in Nepalese rupees. Check the source for current prices, discounts and availability.'

  return (
    <div className="container-px pb-12 pt-24 sm:pt-28">
      <Seo title={title} description={description} />
      <header className="mb-7 max-w-2xl border-b border-line pb-5">
        <h1 className="font-display text-4xl font-bold sm:text-5xl">{title}</h1>
        <p className="mt-3 text-sm text-muted">{description}</p>
        <Reviewed date={isArrival ? ARRIVAL_CHECKED_ISO : checked} />
      </header>
      {isArrival ? (
        <ol className="grid gap-4 md:grid-cols-2">
          {ARRIVAL_STAGES.map((stage, index) => (
            <li key={stage.title} className="rounded-token-xl border border-line bg-surface p-5">
              <h2 className="font-display text-xl font-bold"><span className="mr-2 text-brand-600">{index + 1}.</span>{stage.title}</h2>
              <p className="my-3 text-sm text-muted">{stage.body}</p>
              <Source url={stage.url}>{stage.source}</Source>
            </li>
          ))}
        </ol>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {prices.map((entry) => (
            <article key={entry.title} className="rounded-token-xl border border-line bg-surface p-5">
              <h2 className="font-display text-xl font-bold">{entry.title}</h2>
              <p className="mt-1 text-xs font-semibold text-muted">{entry.kind}</p>
              <dl className="my-4 divide-y divide-line">
                {entry.rates.map((rate) => (
                  <div key={rate.label} className="flex justify-between gap-3 py-2 text-sm">
                    <dt>{rate.label}</dt>
                    <dd className="shrink-0 font-bold">{rate.amount === 0 ? 'Free' : `NPR ${rate.amount.toLocaleString('en-US')}`}</dd>
                  </div>
                ))}
              </dl>
              {entry.sources.map((source) => <Source key={source.url} url={source.url}>{source.name}</Source>)}
            </article>
          ))}
          <p className="text-sm text-muted md:col-span-2">For airport taxis, hotels and guide rates, check your dates and ask the provider for the total.</p>
        </div>
      )}
      <div className="mt-6 flex flex-wrap gap-3">
        <Link className="btn-primary" to={isArrival ? '/prices' : '/plan'}>{isArrival ? 'What things cost' : 'Build my trip'}</Link>
        <Link className="btn-outline" to="/permits">Permits &amp; safety</Link>
      </div>
    </div>
  )
}
