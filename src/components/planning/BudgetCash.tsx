import { Link } from 'react-router-dom'
import { SOURCES } from '@/data/planningSources'
import type { PermitTotals } from '@/lib/permitCalc'
import { COST_FIELDS, type Budget, type CostKey, type Costs } from '@/lib/trekBudget'
import { parseAmount } from '@/lib/tripBudget'
import { npr } from '@/lib/tripCosts'
import { HubSection, card, textLink } from '@/components/destination/ui'
import { Field, Sources, Stat } from './shared'

interface Props {
  costs: Costs
  budget: Budget
  permits: PermitTotals
  trailDays: string
  daysError?: string
  listedDays?: string
  bufferDays: number
  payAtGate: boolean
  gateTotal: number
  onCost: (key: CostKey, value: string) => void
  onTrailDays: (value: string) => void
  onPayAtGate: (value: boolean) => void
}

export default function BudgetCash({
  costs, budget, permits, trailDays, daysError, listedDays, bufferDays, payAtGate, gateTotal, onCost, onTrailDays, onPayAtGate,
}: Props) {
  const entered = budget.lines.length > 0
  const unconfirmedCash = permits.lines.filter((l) => l.counted && !l.amount && l.fee.atGate).map((l) => l.fee.name)

  return (
    <HubSection
      id="budget"
      eyebrow="Budget and cash"
      title="What to carry in rupees"
      intro="We do not publish daily prices we cannot source. Enter the figures you have been quoted and they are added up with the published fees."
    >
      <div className={`${card} p-4 text-sm leading-relaxed text-hub-ink`}>
        <p>
          <strong>Carry cash.</strong> UK government travel advice says to carry enough funds in case of delays, particularly
          in remote areas, where ATMs may not be available and cards are not accepted.
        </p>
        <p className="mt-2 text-hub-muted">Our suggestion: draw rupees in Kathmandu or Pokhara before the trailhead.</p>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Field
          label="Days on the trail"
          help={listedDays ? `Our guide lists ${listedDays}.` : 'From your itinerary.'}
          error={daysError}
        >
          {(props) => <input {...props} type="number" inputMode="numeric" min={1} max={90} value={trailDays} onChange={(e) => onTrailDays(e.target.value)} />}
        </Field>
        {COST_FIELDS.map((f) => (
          <Field
            key={f.key}
            label={`${f.label} (NPR)`}
            help={f.help}
            error={costs[f.key].trim() && parseAmount(costs[f.key]) === null ? 'Enter an amount of 0 or more.' : undefined}
          >
            {(props) => <input {...props} type="number" inputMode="numeric" min={0} value={costs[f.key]} onChange={(e) => onCost(f.key, e.target.value)} />}
          </Field>
        ))}
      </div>

      {gateTotal > 0 && (
        <label className="mt-3 flex min-h-11 items-center gap-2 text-sm text-hub-ink">
          <input type="checkbox" className="h-5 w-5 accent-brand-500" checked={payAtGate} onChange={(e) => onPayAtGate(e.target.checked)} />
          I will pay the entry fees ({npr(gateTotal)}) in cash at the gate
        </label>
      )}

      <div className="mt-4" role="status">
        {!entered ? (
          <p className={`${card} border-dashed p-4 text-hub-muted`}>Enter your figures to see a total. Nothing is assumed.</p>
        ) : (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              <Stat
                label="Cash to carry"
                value={npr(budget.cash)}
                note={bufferDays ? `Includes ${bufferDays} spare day${bufferDays === 1 ? '' : 's'}.` : 'No spare days counted yet.'}
              />
              <Stat label="Entered costs in total" value={npr(budget.total)} note="Your estimates, not a quote." />
            </div>
            <ul className={`${card} mt-3 divide-y divide-hub-line text-sm text-hub-ink`}>
              {budget.lines.map((l) => (
                <li key={l.key} className="flex justify-between gap-4 p-3">
                  <span>{l.label}{!l.cash && ' (paid ahead)'}</span>
                  <span className="shrink-0 font-bold tabular-nums">{npr(l.amount)}</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      {(budget.missing.length > 0 || unconfirmedCash.length > 0) && (
        <p className="mt-3 text-sm text-hub-ink">
          <strong>Not included:</strong> {[...budget.missing, ...unconfirmedCash].join('; ')}.
        </p>
      )}
      <p className="mt-1 text-sm text-hub-muted">
        Permit fees you pay ahead or in US dollars, your visa, gear, tips and insurance are also outside this total.
      </p>
      <p className="flex flex-wrap gap-x-6">
        <Link to="/prices" className={textLink}>Published fares and entry fees</Link>
        <Link to="/trips" className={textLink}>Save a trip and its budget</Link>
      </p>
      <Sources list={[SOURCES.fcdo]} />
    </HubSection>
  )
}
