import { resolveItem, type ItemKind } from '@/lib/catalog'
import { dateFrom, dayCountOf, formatDay, routeCovering, stopsOn, type Stop } from '@/lib/tripDays'
import { npr, type TripCosts } from '@/lib/tripCosts'
import { budgetTotal, money, OTHER, type TripBudget } from '@/lib/tripBudget'
import type { PermitLine, TripPermits } from '@/lib/tripPermits'

interface Props {
  trip: { title: string; start_date: string | null; party_size: number; notes: string | null }
  stops: Stop[]
  costs: TripCosts
  permits: TripPermits
  budget?: TripBudget
}

const h2 = 'mt-6 border-b border-black pb-1 font-display text-lg'
const name = (s: { kind: ItemKind; slug: string }) => {
  const item = resolveItem(s.kind, s.slug)
  return item ? `${item.name} (${item.sub})` : 'A place no longer in our directory'
}

function Permit({ p }: { p: PermitLine }) {
  return (
    <li className="mt-2">
      <strong>{p.name}</strong>: {p.fee ? `${p.fee.text} (checked ${formatDay(dateFrom(p.fee.checked)!)}, ${p.fee.source.url})` : 'Price not listed'}
      {p.places.length > 0 && <> (for {p.places.join(', ')})</>}
      <br />
      {p.link ? `${p.link.label}: ${p.link.url}` : 'No official page on file.'}
    </li>
  )
}

/** The paper version: shown only when printing, plain black on white. */
export default function PrintSheet({ trip, stops, costs, permits, budget }: Props) {
  const days = dayCountOf(stops)
  const loose = stopsOn(stops, null)
  const checked = dateFrom(costs.checked)
  const start = dateFrom(trip.start_date)
  const mine = budget && budgetTotal(budget, costs.stops.map((s) => s.key))
  const unlisted = costs.stops.filter((s) => !s.hasFee)
  return (
    <div className="hidden text-[11pt] leading-snug text-black print:block">
      <h1 className="font-display text-2xl">{trip.title}</h1>
      <p>
        {trip.party_size} {trip.party_size === 1 ? 'traveller' : 'travellers'}
        {start && `, starting ${formatDay(start)}`}. Made with NepalBuddy on {formatDay(new Date())}. A plan, not a booking.
      </p>
      {trip.notes && <p className="mt-2 whitespace-pre-wrap">{trip.notes}</p>}

      <h2 className={h2}>Itinerary</h2>
      {!stops.length && <p className="mt-2">No stops yet.</p>}
      <ul>
        {Array.from({ length: days }, (_, day) => {
          const group = stopsOn(stops, day)
          const date = dateFrom(trip.start_date, day)
          const covering = group.length ? undefined : routeCovering(stops, day)
          return (
            <li key={day} className="mt-2">
              <strong>Day {day + 1}{date && `, ${formatDay(date)}`}</strong>
              <br />
              {group.length ? group.map(name).join('; ') : covering ? `Continuing ${name(covering)}` : 'Nothing planned.'}
            </li>
          )
        })}
      </ul>
      {loose.length > 0 && <p className="mt-2"><strong>Not on a day yet:</strong> {loose.map(name).join('; ')}</p>}

      <h2 className={h2}>Permits and tickets</h2>
      <p className="mt-2">Fees and rules change. Verify locally before you pay or set out.</p>
      <ul>
        {permits.lines.map((p) => <Permit key={p.name} p={p} />)}
        {permits.visa && <Permit p={permits.visa} />}
      </ul>
      {permits.unknown.length > 0 && <p className="mt-2">No permit information on file for {permits.unknown.join(', ')}.</p>}

      <h2 className={h2}>Costs (not a quote)</h2>
      {costs.fees.length > 0 && (
        <>
          <p className="mt-2"><strong>Verified entry fees per person</strong>{checked && `, checked ${formatDay(checked)}`}</p>
          <ul>
            {costs.fees.map((f) => (
              <li key={f.slug}>{f.name}: {f.each === null ? f.allRates : npr(f.each)}. {f.source}</li>
            ))}
          </ul>
          {costs.feeTotal && <p>Listed entry fees for the party: {npr(costs.feeTotal.party)}</p>}
        </>
      )}
      {unlisted.length > 0 && <p className="mt-2">Price not listed: {unlisted.map((s) => s.name).join(', ')}.</p>}
      {budget && mine?.any && (
        <>
          <p className="mt-2"><strong>Your own estimates, for the whole group</strong> (entered by you, not checked by NepalBuddy)</p>
          <ul>
            {[...costs.stops, { key: OTHER, name: 'Anything else' }]
              .filter((s) => budget.amounts[s.key] !== undefined)
              .map((s) => <li key={s.key}>{s.name}: {money(budget.currency, budget.amounts[s.key])}</li>)}
          </ul>
          <p>Your total: {money(budget.currency, mine.total)}</p>
        </>
      )}
    </div>
  )
}
