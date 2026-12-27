import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Seo from '@/components/Seo'
import { VISITORS, type PermitId, type Visitor } from '@/data/permitFees'
import { REGIONS, TREKS, getTrekPlan, type TrekPlan } from '@/data/trekPlanning'
import { permitTotals } from '@/lib/permitCalc'
import { emptyCosts, trekBudget } from '@/lib/trekBudget'
import { trekInfo } from '@/lib/trekInfo'
import { MONTH_SHORT, nepalMonth } from '@/lib/journeys'
import { ROUTE_META } from '@/lib/routeMeta'
import { card, textLink } from '@/components/destination/ui'
import { Field } from '@/components/planning/shared'
import PermitCalculator from '@/components/planning/PermitCalculator'
import AltitudePacing from '@/components/planning/AltitudePacing'
import FlightBuffer from '@/components/planning/FlightBuffer'
import SeasonByRegion from '@/components/planning/SeasonByRegion'
import BudgetCash from '@/components/planning/BudgetCash'

const SECTIONS = [
  ['permits', 'Permits'],
  ['altitude', 'Altitude'],
  ['flights', 'Flights'],
  ['seasons', 'Seasons'],
  ['budget', 'Budget and cash'],
] as const

const MAX_PEOPLE = 30
const MAX_DAYS = 90
const MAX_BUFFER = 14

/** A whole number in range, or null. */
function whole(value: string, min: number, max: number): number | null {
  const n = Number(value)
  return value.trim() && Number.isInteger(n) && n >= min && n <= max ? n : null
}

const rangeError = (value: string, parsed: number | null, min: number, max: number) =>
  value.trim() && parsed === null ? `Enter a whole number from ${min} to ${max}.` : undefined

export default function TrekPlannerPage() {
  const [params, setParams] = useSearchParams()
  const slug = params.get('trek')
  const plan = getTrekPlan(slug)
  const [visitor, setVisitor] = useState<Visitor>('foreign')
  const [people, setPeople] = useState('1')
  const [month, setMonth] = useState(() => nepalMonth())
  const party = whole(people, 1, MAX_PEOPLE)

  const choose = (next: string) => setParams(next ? { trek: next } : {}, { replace: true })

  return (
    <div className="hub min-h-screen bg-hub-bg pt-16">
      <Seo {...ROUTE_META['/trek-planner']} />
      <header className="border-b border-hub-line bg-hub-surface">
        <div className="container-px py-8 sm:py-10">
          <p className="text-[13px] font-bold uppercase tracking-[0.18em] text-brand-500">Trek planner</p>
          <h1 className="mt-2 font-display text-[34px] font-medium leading-tight tracking-[-0.015em] text-hub-ink sm:text-[46px]">
            Check the plan before the trail
          </h1>
          <p className="mt-2 max-w-2xl text-hub-muted">
            Permits, sleeping altitude, spare days, season and cash for one trek. Fees come from published sources; anything
            we cannot confirm says so.
          </p>

          <form className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" onSubmit={(e) => e.preventDefault()}>
            <Field label="Trek">
              {(props) => (
                <select {...props} value={plan?.slug ?? ''} onChange={(e) => choose(e.target.value)}>
                  <option value="">Choose a trek</option>
                  {REGIONS.map((r) => (
                    <optgroup key={r.id} label={r.name}>
                      {TREKS.filter((t) => t.region === r.id).map((t) => (
                        <option key={t.slug} value={t.slug}>{trekInfo(t).name}</option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              )}
            </Field>
            <Field label="You are a">
              {(props) => (
                <select {...props} value={visitor} onChange={(e) => setVisitor(e.target.value as Visitor)}>
                  {VISITORS.map((v) => <option key={v.id} value={v.id}>{v.label}</option>)}
                </select>
              )}
            </Field>
            <Field label="Travellers" error={party === null ? `Enter a whole number from 1 to ${MAX_PEOPLE}.` : undefined}>
              {(props) => <input {...props} type="number" inputMode="numeric" min={1} max={MAX_PEOPLE} value={people} onChange={(e) => setPeople(e.target.value)} />}
            </Field>
            <Field label="Month you start">
              {(props) => (
                <select {...props} value={month} onChange={(e) => setMonth(Number(e.target.value))}>
                  {MONTH_SHORT.map((label, i) => <option key={label} value={i}>{label}</option>)}
                </select>
              )}
            </Field>
          </form>

          {plan && (
            <nav aria-label="Planner sections" className="mt-4 flex flex-wrap gap-x-5">
              {SECTIONS.map(([anchor, label]) => <a key={anchor} href={`#${anchor}`} className={textLink}>{label}</a>)}
              <Link to={`/destinations/${plan.slug}`} className={textLink}>{trekInfo(plan).name} guide</Link>
              {plan.journey && <Link to={`/journeys/${plan.journey}`} className={textLink}>Route on the map</Link>}
            </nav>
          )}
        </div>
      </header>

      <div className="container-px pb-12">
        {plan ? (
          <TrekTools key={plan.slug} plan={plan} visitor={visitor} people={party ?? 1} month={month} onMonth={setMonth} />
        ) : (
          <>
            <div className={`${card} mt-8 border-dashed p-5`}>
              <p className="text-hub-ink">
                {slug ? 'We have no planning data for that route. Choose a trek above.' : 'Choose a trek above to see its permits, altitude pacing and cash.'}
              </p>
              <p className="flex flex-wrap gap-x-6">
                <Link to="/explore" className={textLink}>Browse places</Link>
                <Link to="/journeys" className={textLink}>Browse journeys</Link>
              </p>
            </div>
            <SeasonByRegion month={month} onMonth={setMonth} />
          </>
        )}
      </div>
    </div>
  )
}

/** Keyed by trek, so figures entered for one route never carry to another. */
function TrekTools({
  plan, visitor, people, month, onMonth,
}: {
  plan: TrekPlan
  visitor: Visitor
  people: number
  month: number
  onMonth: (month: number) => void
}) {
  const info = trekInfo(plan)
  const [restricted, setRestricted] = useState(String(plan.restrictedDays ?? ''))
  const [included, setIncluded] = useState<ReadonlySet<PermitId>>(new Set())
  const [trail, setTrail] = useState(String(info.maxDays ?? ''))
  const [buffer, setBuffer] = useState('')
  const [departure, setDeparture] = useState('')
  const [costs, setCosts] = useState(emptyCosts)
  const [payAtGate, setPayAtGate] = useState(true)

  const restrictedDays = whole(restricted, 1, MAX_DAYS)
  const trailDays = whole(trail, 1, MAX_DAYS)
  const spare = whole(buffer, 0, MAX_BUFFER)
  const permits = permitTotals(plan.permits, { visitor, people, month, restrictedDays, included })
  const gateTotal = permits.lines.reduce(
    (n, l) => n + (l.counted && l.fee.atGate && l.amount?.currency === 'NPR' ? l.amount.each * people : 0),
    0,
  )
  const budget = trekBudget({
    costs,
    people,
    days: trailDays === null ? null : trailDays + (spare ?? 0),
    gateFees: payAtGate ? gateTotal : 0,
  })

  const toggle = (id: PermitId) =>
    setIncluded((set) => new Set(set.has(id) ? [...set].filter((x) => x !== id) : [...set, id]))

  return (
    <>
      <PermitCalculator
        plan={plan}
        totals={permits}
        people={people}
        month={month}
        restrictedDays={restricted}
        daysError={rangeError(restricted, restrictedDays, 1, MAX_DAYS)}
        onRestrictedDays={setRestricted}
        onToggle={toggle}
      />
      <AltitudePacing plan={plan} />
      <FlightBuffer
        plan={plan}
        tripDays={trailDays}
        buffer={buffer}
        bufferDays={spare ?? 0}
        bufferError={rangeError(buffer, spare, 0, MAX_BUFFER)}
        departure={departure}
        onBuffer={setBuffer}
        onDeparture={setDeparture}
      />
      <SeasonByRegion month={month} region={plan.region} trek={plan.slug} onMonth={onMonth} />
      <BudgetCash
        costs={costs}
        budget={budget}
        permits={permits}
        trailDays={trail}
        daysError={rangeError(trail, trailDays, 1, MAX_DAYS)}
        listedDays={info.listedDays}
        bufferDays={spare ?? 0}
        payAtGate={payAtGate}
        gateTotal={gateTotal}
        onCost={(key, value) => setCosts((c) => ({ ...c, [key]: value }))}
        onTrailDays={setTrail}
        onPayAtGate={setPayAtGate}
      />
    </>
  )
}
