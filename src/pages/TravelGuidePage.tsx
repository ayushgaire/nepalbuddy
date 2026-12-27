import { Link } from 'react-router-dom'
import Seo from '@/components/Seo'
import { ROUTE_META } from '@/lib/routeMeta'
import JustLanded from '@/components/arrival/JustLanded'
import RupeeConverter from '@/components/tools/RupeeConverter'
import { SourceNote, VerifiedBadge } from '@/components/SourceNote'
import { ARRIVAL_CHECKED_ISO, ARRIVAL_STAGES } from '@/data/arrival'

import { admissionPrices, transportFares, PRICE_CHECKED_ISO } from '@/data/travelPrices'

const prices = [
  ...transportFares,
  ...admissionPrices.map((entry) => ({
    title: `${entry.name} admission`,
    kind: 'Official fee · per person, per entry',
    rates: entry.rates,
    sources: [{ name: 'Nepal Tourism Board', url: entry.source }],
  })),
  {
    title: 'Tourist SIM and eSIM',
    kind: 'Operator-published · per plan · fair use applies',
    rates: [{ label: 'Ncell · 7 days', amount: 595 }, { label: 'Ncell · 14 days', amount: 995 }, { label: 'Ncell · 28 days', amount: 1995 }],
    sources: [{ name: 'Ncell tourist SIM plans', url: 'https://www.ncell.com.np/en/individual/tourist-sim' }],
  },
]

export default function TravelGuidePage({ mode }: { mode: 'arrival' | 'prices' }) {
  const isArrival = mode === 'arrival'
  const { title, description } = ROUTE_META[isArrival ? '/arrival' : '/prices']

  return (
    <div className="container-px pb-12 pt-24 sm:pt-28">
      <Seo title={title} description={description} />
      <div className="mb-8 grid items-center gap-6 lg:grid-cols-[1.4fr_1fr]">
        <header className="max-w-2xl">
          <h1 className="summit-title">
            {isArrival ? <>First day <em>in Nepal</em></> : <>What things <em>cost</em></>}
          </h1>
          <p className="mt-3 text-base text-muted">{description}</p>
          <div className="mt-3">
            <VerifiedBadge date={isArrival ? ARRIVAL_CHECKED_ISO : PRICE_CHECKED_ISO} label="Sources checked" />
          </div>
        </header>
        {!isArrival && (
          <div className="rounded-token-xl border border-line bg-surface p-5">
            <h2 className="mb-3 text-lg font-semibold tracking-tight">Convert Nepali rupees</h2>
            <RupeeConverter />
          </div>
        )}
      </div>
      {isArrival ? (
        <>
        <JustLanded />
        <h2 className="mb-4 mt-12 text-[12px] font-bold uppercase tracking-[0.14em] text-faint">Each step, with its source</h2>
        <ol className="grid gap-4 md:grid-cols-2">
          {ARRIVAL_STAGES.map((stage, index) => (
            <li key={stage.title} className="rounded-token-xl border border-line bg-surface p-5">
              <h3 className="font-display text-xl font-bold"><span className="mr-2 text-brand-600">{index + 1}.</span>{stage.title}</h3>
              <p className="my-3 text-sm text-muted">{stage.body}</p>
              <SourceNote source={{ label: stage.source, url: stage.url }} />
            </li>
          ))}
        </ol>
        </>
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
              {entry.sources.map((source) => (
                <SourceNote key={source.url} source={{ label: source.name, url: source.url }} />
              ))}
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
