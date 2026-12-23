import { Link } from 'react-router-dom'
import Seo from '@/components/Seo'
import JustLanded from '@/components/arrival/JustLanded'
import RupeeConverter from '@/components/tools/RupeeConverter'
import { SourceNote, VerifiedBadge } from '@/components/SourceNote'
import { ARRIVAL_CHECKED_ISO, ARRIVAL_STAGES } from '@/data/arrival'

import { admissionPrices, landHimalayan, PRICE_CHECKED_ISO } from '@/data/travelPrices'

const prices = [
  {
    title: 'Kathmandu to Pokhara tourist bus',
    kind: 'Operator-published · one way per person',
    rates: [{ label: 'Land Himalayan · 2×2 sofa', amount: 1300 }, { label: 'Land Himalayan · 2×1 luxury sofa', amount: 1600 }],
    sources: [{ name: 'Land Himalayan', url: landHimalayan }],
  },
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
  const title = isArrival ? 'First day in Nepal' : 'What things cost'
  const description = isArrival
    ? 'What to sort when you land at Tribhuvan airport in Kathmandu: visa, SIM, cash, taxi and staying safe, each with a source.'
    : 'Published fares and entry fees in Nepalese rupees. Check the source for current prices, discounts and availability.'

  return (
    <div className="container-px pb-12 pt-24 sm:pt-28">
      <Seo title={title} description={description} />
      <header className="mb-7 max-w-2xl border-b border-line pb-5">
        <h1 className="font-display text-4xl font-bold sm:text-5xl">{title}</h1>
        <p className="mt-3 text-sm text-muted">{description}</p>
        <div className="mt-3">
          <VerifiedBadge date={isArrival ? ARRIVAL_CHECKED_ISO : PRICE_CHECKED_ISO} label="Sources checked" />
        </div>
      </header>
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
          <div className="rounded-token-xl border border-brand-300 bg-surface p-5 md:col-span-2 md:max-w-md">
            <p className="mb-3 text-[12px] font-bold uppercase tracking-[0.14em] text-faint">Rupees in your money</p>
            <RupeeConverter />
          </div>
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
