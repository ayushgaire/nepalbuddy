// The traveller's own trip figures, in rupees, plus the permit fees we can
// state. Blank fields are reported as missing, never counted as zero.

import { parseAmount } from '@/lib/tripBudget'

export interface Costs {
  /** Food and a bed, per person per day. */
  living: string
  guide: string
  porter: string
  reserve: string
  /** Flights and buses, whole party, usually paid before the trail. */
  travel: string
}

export const emptyCosts: Costs = { living: '', guide: '', porter: '', reserve: '', travel: '' }

export type CostKey = keyof Costs

export interface BudgetQuery {
  costs: Costs
  people: number
  /** Days on the trail, buffer days included. Null when unknown. */
  days: number | null
  /** Rupee permit fees to hand over in cash at the gate. */
  gateFees: number
}

export interface BudgetLine {
  key: CostKey | 'gate'
  label: string
  amount: number
  cash: boolean
}

export interface Budget {
  lines: BudgetLine[]
  cash: number
  total: number
  /** Names of the amounts whose fields are blank or unusable. */
  missing: string[]
}

/** `label` names the input; `line` names the whole-stay amount worked out from it. */
export const COST_FIELDS: { key: CostKey; label: string; line: string; help: string }[] = [
  { key: 'living', label: 'Food and lodging, per person per day', line: 'Food and lodging', help: 'Ask your lodges or agency.' },
  { key: 'guide', label: 'Guide, per day for the group', line: 'Guide', help: 'From your agency. Enter 0 if included elsewhere.' },
  { key: 'porter', label: 'Porters, per day for the group', line: 'Porters', help: 'Enter 0 if you are not hiring one.' },
  { key: 'reserve', label: 'Emergency cash, for the group', line: 'Emergency cash', help: 'For delays, a change of plan or a way down.' },
  { key: 'travel', label: 'Flights and buses, for the group', line: 'Flights and buses', help: 'Paid ahead, so kept out of trail cash.' },
]

export function trekBudget({ costs, people, days, gateFees }: BudgetQuery): Budget {
  const multiplier: Record<CostKey, number | null> = {
    living: days === null ? null : days * people,
    guide: days,
    porter: days,
    reserve: 1,
    travel: 1,
  }
  const missing: string[] = []
  const lines = COST_FIELDS.flatMap<BudgetLine>(({ key, line }) => {
    const amount = parseAmount(costs[key])
    const times = multiplier[key]
    if (amount === null || times === null) {
      missing.push(line)
      return []
    }
    return [{ key, label: line, amount: amount * times, cash: key !== 'travel' }]
  })
  const all: BudgetLine[] = gateFees
    ? [...lines, { key: 'gate', label: 'Entry fees paid at the gate', amount: gateFees, cash: true }]
    : lines
  const sum = (list: BudgetLine[]) => list.reduce((n, l) => n + l.amount, 0)
  return { lines: all, cash: sum(all.filter((l) => l.cash)), total: sum(all), missing }
}
