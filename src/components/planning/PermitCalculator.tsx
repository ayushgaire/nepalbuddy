import { Link } from 'react-router-dom'
import { SOURCES, type PlanningSource } from '@/data/planningSources'
import type { PermitId } from '@/data/permitFees'
import type { TrekPlan } from '@/data/trekPlanning'
import type { PermitLine, PermitTotals } from '@/lib/permitCalc'
import { npr } from '@/lib/tripCosts'
import { MONTH_SHORT } from '@/lib/journeys'
import { HubSection, card, textLink } from '@/components/destination/ui'
import { Field, Sources, Stat } from './shared'

const usd = (n: number) => `USD ${n.toLocaleString('en-US')}`
const money = (currency: 'NPR' | 'USD', n: number) => (currency === 'NPR' ? npr(n) : usd(n))

interface Props {
  plan: TrekPlan
  totals: PermitTotals
  people: number
  month: number
  restrictedDays: string
  daysError?: string
  onRestrictedDays: (value: string) => void
  onToggle: (id: PermitId) => void
}

export default function PermitCalculator({ plan, totals, people, month, restrictedDays, daysError, onRestrictedDays, onToggle }: Props) {
  const restricted = totals.lines.some((l) => l.fee.rule?.type === 'restricted')
  const sources = [...new Set(totals.lines.map((l) => l.fee.source).filter((s): s is PlanningSource => !!s))]
  const party = `${people} ${people === 1 ? 'traveller' : 'travellers'}`
  const missingNote = totals.missing
    ? `Not including ${totals.missing} fee${totals.missing === 1 ? '' : 's'} we cannot state.`
    : undefined

  return (
    <HubSection
      id="permits"
      eyebrow="Permits and fees"
      title="What this route asks you to carry"
      intro="Only fees the Department of Immigration or the Nepal Tourism Board publishes are added up. Fees change, so verify each one at the issuing office before you pay."
    >
      {restricted && (
        <div className="mb-4 max-w-xs">
          <Field
            label="Days inside the restricted area"
            help={`${plan.restrictedDays ? 'Starts from our route outline. ' : ''}Ask your agency how many days your permit must cover.`}
            error={daysError}
          >
            {(props) => (
              <input {...props} type="number" inputMode="numeric" min={1} max={90} value={restrictedDays} onChange={(e) => onRestrictedDays(e.target.value)} />
            )}
          </Field>
        </div>
      )}

      <ul className={`${card} divide-y divide-hub-line`}>
        {totals.lines.map((line) => (
          <Line key={line.id} line={line} people={people} onToggle={onToggle} />
        ))}
      </ul>

      <div className="mt-4 grid gap-3 sm:grid-cols-2" role="status">
        {(totals.total.NPR > 0 || totals.total.USD === 0) && (
          <Stat
            label={`Published fees in rupees, ${party}`}
            value={totals.total.NPR ? npr(totals.total.NPR) : 'No total yet'}
            note={missingNote}
          />
        )}
        {totals.total.USD > 0 && (
          <Stat
            label={`Restricted-area fees in US dollars, ${party}`}
            value={usd(totals.total.USD)}
            note={`Rate for a ${MONTH_SHORT[month]} start. Kept separate: we do not convert currency.`}
          />
        )}
      </div>

      {plan.note && <p className="mt-3 text-sm text-hub-ink">{plan.note}</p>}
      <p className="mt-3 text-sm text-hub-muted">
        NTB says specific protected areas require a licensed guide and an agency-issued TIMS card. Restricted-area permits
        are arranged through a registered agency. Your visa is not included here.
      </p>
      <Link to="/permits" className={textLink}>All permits we list and emergency numbers</Link>
      <Sources list={sources.length ? sources : [SOURCES.restricted]} />
    </HubSection>
  )
}

function Line({ line, people, onToggle }: { line: PermitLine; people: number; onToggle: (id: PermitId) => void }) {
  const { fee, amount } = line
  return (
    <li className="grid gap-x-6 gap-y-1 p-4 sm:grid-cols-[minmax(0,1fr)_auto]">
      <div className="min-w-0">
        <p className="font-semibold text-hub-ink">{fee.name}</p>
        {fee.note && <p className="text-sm text-hub-muted">{fee.note}</p>}
        {fee.conflict && <p className="text-sm text-hub-ink">{fee.conflict}</p>}
        {line.working && <p className="text-sm text-hub-muted">{line.working}, per person</p>}
        {line.check && (
          <>
            <p className="mt-1 text-sm font-semibold text-hub-ink">Check whether this applies: {line.check}</p>
            <label className="mt-1 inline-flex min-h-11 items-center gap-2 text-sm text-hub-ink">
              <input type="checkbox" className="h-5 w-5 accent-brand-500" checked={line.counted} onChange={() => onToggle(line.id)} />
              Count it in my total
              <span className="sr-only">: {fee.name}</span>
            </label>
          </>
        )}
      </div>
      <div className="sm:text-right">
        {amount ? (
          <>
            <p className="font-bold text-hub-ink">{money(amount.currency, amount.each * people)}</p>
            <p className="text-[13px] text-hub-muted">{money(amount.currency, amount.each)} per person</p>
          </>
        ) : (
          <p className="font-bold text-hub-ink">{line.unknown}</p>
        )}
        {!line.counted && <p className="text-[13px] text-hub-muted">Not in total</p>}
      </div>
    </li>
  )
}
