import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { TripBudgetState } from '@/hooks/useTripBudget'
import { budgetTotal, money, parseAmount, CURRENCIES, OTHER, type Currency } from '@/lib/tripBudget'
import type { CostStop } from '@/lib/tripCosts'
import { field } from './styles'

function Amount({ label, value, onChange }: { label: string; value?: number; onChange: (value: string) => void }) {
  const [draft, setDraft] = useState(value === undefined ? '' : String(value))
  const invalid = draft !== '' && parseAmount(draft) === null
  return (
    <span className="block w-full sm:w-40">
      <input
        type="number"
        inputMode="decimal"
        min={0}
        step="any"
        className={field}
        value={draft}
        aria-label={label}
        aria-invalid={invalid}
        placeholder="Your estimate"
        onChange={(e) => {
          setDraft(e.target.value)
          onChange(e.target.value)
        }}
      />
      {invalid && <span className="mt-1 block text-[13px] text-red-800">Enter 0 or more.</span>}
    </span>
  )
}

const row = 'flex flex-col gap-2 border-t border-hub-line py-3 sm:flex-row sm:items-center sm:justify-between'

/** One line per stop for the traveller's own figure, then their total. */
export default function BudgetEditor({ stops, state }: { stops: CostStop[]; state: TripBudgetState }) {
  const { budget, kept, setAmount, setCurrency } = state
  const { total, any, missing } = budgetTotal(budget, stops.map((s) => s.key))
  return (
    <div className="mt-6">
      <h3 className="font-display text-lg font-medium text-hub-ink">Your own estimate</h3>
      <p className="mt-1 text-sm text-hub-muted">
        Enter what you expect to pay for your whole group. Saved in this browser only, and not part of the share link.
      </p>
      <label className="mt-2 block max-w-40 text-sm font-bold text-hub-ink">
        Currency
        <select className={`${field} mt-1 font-normal`} value={budget.currency} onChange={(e) => setCurrency(e.target.value as Currency)}>
          {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
      <p className="mt-1 text-[13px] text-hub-muted">Changing the currency relabels your figures. It does not convert them.</p>
      <ul className="mt-3">
        {stops.map((s) => (
          <li key={s.key} className={row}>
            <span className="min-w-0 text-sm">
              {s.href ? (
                <Link to={s.href} className="font-bold text-hub-ink underline-offset-4 hover:underline">{s.name}</Link>
              ) : (
                <span className="font-bold text-hub-ink">{s.name}</span>
              )}
              <span className="block text-[13px] text-hub-muted">{s.note}</span>
            </span>
            <Amount label={`Your estimate for ${s.name}, in ${budget.currency}`} value={budget.amounts[s.key]} onChange={(v) => setAmount(s.key, v)} />
          </li>
        ))}
        <li className={row}>
          <span className="text-sm font-bold text-hub-ink">
            Anything else
            <span className="block text-[13px] font-normal text-hub-muted">Flights, food, transport, gear.</span>
          </span>
          <Amount label={`Your estimate for anything else, in ${budget.currency}`} value={budget.amounts[OTHER]} onChange={(v) => setAmount(OTHER, v)} />
        </li>
      </ul>
      <p role="status" className="border-t border-hub-ink pt-3 text-sm text-hub-ink">
        {any ? (
          <>
            <span className="font-bold">Your total: {money(budget.currency, total)}</span>
            {missing > 0 && `, with ${missing} ${missing === 1 ? 'stop' : 'stops'} still blank`}
          </>
        ) : (
          'No estimates entered yet.'
        )}
      </p>
      {!kept && <p role="alert" className="mt-1 text-[13px] text-red-800">This browser won’t store your figures. They will be lost when you leave.</p>}
    </div>
  )
}
