// The traveller's own cost estimates. Kept in this browser only: they are not
// sent to the database and a share link never carries them.

export const CURRENCIES = ['NPR', 'USD', 'EUR', 'GBP', 'INR'] as const
export type Currency = (typeof CURRENCIES)[number]

/** The key for costs that belong to no single stop. */
export const OTHER = 'other'
const MAX_AMOUNT = 1_000_000_000

export interface TripBudget {
  currency: Currency
  /** Whole-party amounts, by "kind:slug" or OTHER. */
  amounts: Record<string, number>
}

export const emptyBudget: TripBudget = { currency: 'USD', amounts: {} }

export const budgetKey = (userId: string, tripId: string) => `nb:budget:v1:${userId}:${tripId}`

/** A usable amount, or null for blank, negative or absurd input. */
export function parseAmount(value: unknown): number | null {
  if (typeof value === 'string' && !value.trim()) return null
  const n = typeof value === 'number' || typeof value === 'string' ? Number(value) : NaN
  return Number.isFinite(n) && n >= 0 && n <= MAX_AMOUNT ? Math.round(n * 100) / 100 : null
}

export function setAmount(budget: TripBudget, key: string, value: unknown): TripBudget {
  const { [key]: _old, ...rest } = budget.amounts
  const amount = parseAmount(value)
  return { ...budget, amounts: amount === null ? rest : { ...rest, [key]: amount } }
}

export function parseBudget(raw: string | null): TripBudget {
  try {
    const stored = JSON.parse(raw ?? 'null') as Partial<TripBudget> | null
    if (!stored) return emptyBudget
    const currency = CURRENCIES.find((c) => c === stored.currency) ?? emptyBudget.currency
    return Object.entries(stored.amounts ?? {}).reduce<TripBudget>(
      (budget, [key, value]) => setAmount(budget, key, value),
      { currency, amounts: {} },
    )
  } catch {
    return emptyBudget
  }
}

/** Sums only the traveller's figures for stops still in the trip, plus "other". */
export function budgetTotal(budget: TripBudget, stopKeys: readonly string[]) {
  const given = [...stopKeys, OTHER].filter((k) => budget.amounts[k] !== undefined)
  const cents = given.reduce((sum, k) => sum + Math.round(budget.amounts[k] * 100), 0)
  return {
    total: cents / 100,
    any: given.length > 0,
    missing: stopKeys.filter((k) => budget.amounts[k] === undefined).length,
  }
}

export const money = (currency: Currency, amount: number) =>
  `${currency} ${amount.toLocaleString('en-US', {
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`
