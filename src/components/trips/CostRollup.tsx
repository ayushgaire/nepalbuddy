import { Link } from 'react-router-dom'
import { travelerCategories, type TravelerCategory } from '@/data/travelPrices'
import { npr, span, usd, type TripCosts } from '@/lib/tripCosts'
import { dateFrom, formatDay } from '@/lib/tripDays'
import { ExternalTextLink } from '@/components/destination/ui'
import { card, field, heading, textLink } from './styles'

const sub = 'font-display text-lg font-medium text-hub-ink'
const row = 'border-t border-hub-line py-3'
const travellers = (n: number) => `${n} ${n === 1 ? 'traveller' : 'travellers'}`

interface Props {
  costs: TripCosts
  partySize: number
  visitor: TravelerCategory | ''
  onVisitor: (value: TravelerCategory | '') => void
}

export default function CostRollup({ costs, partySize, visitor, onVisitor }: Props) {
  const { fees, feeTotal, planning, planningTotal, unpriced, fares } = costs
  const checked = dateFrom(costs.checked)
  return (
    <section id="costs" aria-labelledby="costs-title" className={`${card} p-4 sm:p-5`}>
      <h2 id="costs-title" className={heading}>What it may cost</h2>
      <p className="mt-2 text-sm text-hub-muted">
        Estimates from the figures we hold, not a quote. Flights and gear are not included.
      </p>

      {!fees.length && !planning.length && !unpriced.length && (
        <p className="mt-4 text-sm text-hub-muted">Add a stop to see what we know about its price.</p>
      )}

      {fees.length > 0 && (
        <div className="mt-5">
          <h3 className={sub}>Published entry fees</h3>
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
              </li>
            ))}
          </ul>
          {feeTotal && (
            <p className="border-t border-hub-ink pt-3 text-sm text-hub-ink">
              <span className="font-bold">Entry fees listed here: {npr(feeTotal.party)}</span> for {travellers(partySize)} ({npr(feeTotal.each)} each)
            </p>
          )}
          {checked && <p className="mt-1 text-[13px] text-hub-muted">Checked {formatDay(checked)}. Fees change, so confirm at the gate or online.</p>}
        </div>
      )}

      {planning.length > 0 && (
        <div className="mt-6">
          <h3 className={sub}>NepalBuddy planning ranges</h3>
          <p className="mt-1 text-sm text-hub-muted">
            Our own rough daily land cost, times each route’s listed days. No outside body publishes these.
          </p>
          <ul className="mt-2">
            {planning.map((p) => (
              <li key={p.slug} className={row}>
                <p className="flex flex-wrap justify-between gap-x-4 text-sm text-hub-ink">
                  <Link to={`/destinations/${p.slug}`} className="font-bold underline-offset-4 hover:underline">{p.name}</Link>
                  <span>{usd(p.usd)} each</span>
                </p>
                <p className="text-[13px] text-hub-muted">{usd(p.perDay)} a day × {span(p.days)} days. Source: NepalBuddy’s destination page.</p>
              </li>
            ))}
          </ul>
          {planningTotal && (
            <p className="border-t border-hub-ink pt-3 text-sm text-hub-ink">
              <span className="font-bold">Rough range: {usd(planningTotal.party)}</span> for {travellers(partySize)} ({usd(planningTotal.each)} each)
            </p>
          )}
          {planning.length > 1 && (
            <p className="mt-1 text-[13px] text-hub-muted">Stops you would visit on the same days are each counted in full.</p>
          )}
        </div>
      )}

      {fees.length > 0 && planning.length > 0 && (
        <p className="mt-4 rounded-xl bg-hub-soft px-3 py-2.5 text-[13px] text-hub-ink">
          The two figures are not added together: they use different currencies and a daily range may already include some fees.
        </p>
      )}

      {unpriced.length > 0 && (
        <div className="mt-6">
          <h3 className={sub}>Price not listed</h3>
          <p className="mt-1 text-sm text-hub-muted">Left out of both figures.</p>
          <ul className="mt-2">
            {unpriced.map((u) => (
              <li key={u.key} className={`${row} text-sm`}>
                {u.href ? <Link to={u.href} className="font-bold text-hub-ink underline-offset-4 hover:underline">{u.name}</Link> : <span className="font-bold text-hub-ink">{u.name}</span>}
                <span className="block text-[13px] text-hub-muted">{u.reason}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {fares.map((fare) => (
        <div key={fare.title} className="mt-6">
          <h3 className={sub}>A fare you may need</h3>
          <p className="mt-1 text-sm text-hub-ink">
            {fare.title}: {fare.rates.map((r) => npr(r.amount)).join(' to ')} ({fare.kind.toLowerCase()}). Not added above.
          </p>
          {fare.sources.map((s) => <ExternalTextLink key={s.url} href={s.url}>{s.name}</ExternalTextLink>)}
        </div>
      ))}
      <Link to="/prices" className={`${textLink} mt-2`}>All prices we have checked</Link>
    </section>
  )
}
