import { Link } from 'react-router-dom'
import { SOURCES } from '@/data/planningSources'
import { REGIONS, TREKS, type RegionId } from '@/data/trekPlanning'
import { MONTH_SHORT, goodMonths } from '@/lib/journeys'
import { trekInfo } from '@/lib/trekInfo'
import { HubSection, card, textLink } from '@/components/destination/ui'
import { cn } from '@/lib/utils'
import { Sources } from './shared'

const MONTH_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

const NTB_SEASONS = [
  ['Spring and autumn', 'The best time for most trekking areas.'],
  ['October and November', 'The clearest skies, after the monsoon.'],
  ['June to September', 'Monsoon: about 80% of the year’s rain. Manang and Mustang sit in the rain shadow and stay mostly dry.'],
  ['December and January', 'The coldest months, though with bright sun and clear views.'],
]

export default function SeasonByRegion({
  month,
  region,
  trek,
  onMonth,
}: {
  month: number
  region?: RegionId
  trek?: string
  onMonth: (month: number) => void
}) {
  // The chosen trek's region comes first.
  const ordered = [...REGIONS].sort((a, b) => Number(b.id === region) - Number(a.id === region))

  return (
    <HubSection
      id="seasons"
      eyebrow="Best time by region"
      title="When each region walks well"
      intro="Pick a month. Weather in the mountains can turn in any season."
    >
      <dl className="grid gap-3 sm:grid-cols-2">
        {NTB_SEASONS.map(([when, what]) => (
          <div key={when} className={`${card} p-4`}>
            <dt className="font-bold text-hub-ink">{when}</dt>
            <dd className="mt-1 text-sm text-hub-muted">{what}</dd>
          </div>
        ))}
      </dl>

      <div role="group" aria-label="Month" className="mt-6 grid grid-cols-6 gap-1.5 sm:grid-cols-12">
        {MONTH_SHORT.map((label, i) => (
          <button
            key={label}
            type="button"
            aria-pressed={i === month}
            onClick={() => onMonth(i)}
            className={cn(
              'min-h-11 rounded-xl border text-sm font-bold',
              i === month ? 'border-hub-forest bg-hub-forest text-white' : 'border-hub-line bg-hub-surface text-hub-ink hover:border-hub-forest',
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="mt-4 space-y-3">
        {ordered.map((r) => {
          const treks = TREKS.filter((t) => t.region === r.id).map((t) => ({ plan: t, info: trekInfo(t) }))
          const good = treks.filter((t) => goodMonths(t.info.bestSeason)?.has(month)).length
          return (
            <details key={`${r.id}-${region ?? ''}`} open={r.id === region} className={`${card} px-4`}>
              <summary className="min-h-11 cursor-pointer py-3 font-display text-lg text-hub-ink">
                {r.name}
                <span className="ml-2 font-sans text-sm text-hub-muted">
                  {good} of {treks.length} treks list {MONTH_SHORT[month]}
                </span>
              </summary>
              <ul className="divide-y divide-hub-line border-t border-hub-line">
                {treks.map(({ plan, info }) => {
                  const months = goodMonths(info.bestSeason)
                  return (
                    <li key={plan.slug} className="py-3">
                      <p className="flex flex-wrap items-baseline justify-between gap-x-3">
                        <Link
                          to={`/destinations/${plan.slug}`}
                          className={cn('inline-block py-1 font-semibold underline underline-offset-4', plan.slug === trek ? 'text-brand-600' : 'text-hub-ink')}
                        >
                          {info.name}
                        </Link>
                        <span className="text-sm font-bold text-hub-ink">
                          {!months ? 'Season not listed' : months.has(month) ? `In season in ${MONTH_LONG[month]}` : `Outside its listed months`}
                        </span>
                      </p>
                      {months && (
                        <div className="mt-1.5 grid grid-cols-12 gap-0.5" aria-hidden>
                          {MONTH_SHORT.map((label, i) => (
                            <span
                              key={label}
                              className={cn(
                                'rounded-sm py-0.5 text-center text-[10px] font-bold',
                                months.has(i) ? 'bg-hub-forest text-white' : 'bg-hub-soft text-hub-muted',
                                i === month && 'ring-2 ring-brand-500',
                              )}
                            >
                              {label[0]}
                            </span>
                          ))}
                        </div>
                      )}
                      {info.bestSeason && <p className="mt-1 text-sm text-hub-muted">{info.bestSeason}</p>}
                    </li>
                  )
                })}
              </ul>
            </details>
          )
        })}
      </div>

      <p className="mt-3 text-sm text-hub-muted">
        The general pattern above is Nepal Tourism Board’s. The months for each trek are NepalBuddy’s own route notes, not
        an official source.
      </p>
      <Link to={`/when-to-go?month=${month + 1}`} className={textLink}>Routes and festivals in {MONTH_LONG[month]}</Link>
      <Sources list={[SOURCES.ntbClimate]} />
    </HubSection>
  )
}
