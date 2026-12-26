import { Link } from 'react-router-dom'
import { travelerCategories, type TravelerCategory } from '@/data/travelPrices'
import type { TripBudgetState } from '@/hooks/useTripBudget'
import { npr, type TripCosts } from '@/lib/tripCosts'
import { dateFrom, formatDay } from '@/lib/tripDays'
import { ExternalTextLink } from '@/components/destination/ui'
import BudgetEditor from './BudgetEditor'
import { card, field, heading, textLink } from './styles'

const sub = 'font-display text-lg font-medium text-hub-ink'
const row = 'border-t border-hub-line py-3'

interface Props {
  costs: TripCosts
  partySize: number
  visitor: TravelerCategory | ''
  onVisitor: (value: TravelerCategory | '') => void
  /** The owner's own estimates. Left out of the read-only shared view. */
  budget?: TripBudgetState
}

export default function CostRollup({ costs, partySize, visitor, onVisitor, budget }: Props) {
  const { fees, feeTotal, stops, fares } = costs
  const date = dateFrom(costs.checked)
  const checked = date && formatDay(date)
  const unlisted = stops.filter((s) => !s.hasFee)
  return (
    <section id="costs" aria-labelledby="costs-title" className={`${card} p-4 sm:p-5`}>
      <h2 id="costs-title" className={heading}>What it may cost</h2>
      <p className="mt-2 text-sm text-hub-muted">Only prices we have checked against a named source. This is not a quote.</p>

      {!stops.length && <p className="mt-4 text-sm text-hub-muted">Add a stop to see what we know about its price.</p>}

      {fees.length > 0 && (
        <div className="mt-5">
          <h3 className={sub}>Verified entry fees</h3>
          <label className="mt-2 block max-w-xs text-sm font-bold text-hub-ink">
            Who is travelling
            <select className={`${field} mt-1 font-normal`} value={visitor} onChange={(e) => onVisitor(e.target.value as TravelerCategory | '')}>
              <option value="">Choose a visitor type</option>
              {travelerCategories.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
          </label>
          <ul className="mt-3">
            {fees.map((f) => (
              <li key={f.slug} className={row}>
                <p className="flex flex-wrap justify-between gap-x-4 text-sm text-hub-ink">
                  <span className="font-bold">{f.name}</span>
                  <span>{f.each === null ? 'Depends on visitor type' : `${npr(f.each)} each`}</span>
                </p>
                {f.each === null && <p className="text-[13px] text-hub-muted">{f.allRates}</p>}
                <ExternalTextLink href={f.source}>Nepal Tourism Board</ExternalTextLink>
                {checked && <p className="text-[13px] text-hub-muted">Checked {checked}</p>}
              </li>
            ))}
          </ul>
          {feeTotal && (
            <p className="border-t border-hub-ink pt-3 text-sm text-hub-ink">
              <span className="font-bold">Entry fees listed here: {npr(feeTotal.party)}</span> for {partySize}{' '}
              {partySize === 1 ? 'traveller' : 'travellers'} ({npr(feeTotal.each)} each)
            </p>
          )}
        </div>
      )}

      {budget && stops.length > 0 && <BudgetEditor stops={stops} state={budget} />}

      {!budget && unlisted.length > 0 && (
        <div className="mt-6">
          <h3 className={sub}>Price not listed</h3>
          <ul className="mt-2">
            {unlisted.map((s) => (
              <li key={s.key} className={`${row} text-sm`}>
                {s.href ? <Link to={s.href} className="font-bold text-hub-ink underline-offset-4 hover:underline">{s.name}</Link> : <span className="font-bold text-hub-ink">{s.name}</span>}
                <span className="block text-[13px] text-hub-muted">{s.note}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {fares.map((fare) => (
        <div key={fare.title} className="mt-6">
          <h3 className={sub}>A fare you may need</h3>
          <p className="mt-1 text-sm text-hub-ink">
            {fare.title}: {fare.rates.map((r) => npr(r.amount)).join(' to ')} ({fare.kind.toLowerCase()}). Not in any total.
          </p>
          {fare.sources.map((s) => <ExternalTextLink key={s.url} href={s.url}>{s.name}</ExternalTextLink>)}
          {checked && <p className="text-[13px] text-hub-muted">Checked {checked}</p>}
        </div>
      ))}
      <Link to="/prices" className={`${textLink} mt-2`}>All prices we have checked</Link>
    </section>
  )
}
