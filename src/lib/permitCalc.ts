// Permit fees for one trek and party. Adds up published figures only: a fee we
// cannot state is listed as not confirmed and left out of every total.

import { PERMIT_FEES, type PermitFee, type RestrictedRate, type Visitor, type PermitId } from '@/data/permitFees'
import type { TrekPermit } from '@/data/trekPlanning'

export interface PermitQuery {
  visitor: Visitor
  people: number
  /** 0-based month the trek starts in. */
  month: number
  /** Days inside a restricted area; null when not given. */
  restrictedDays: number | null
  /** Permits marked "check" that the traveller has chosen to count. */
  included: ReadonlySet<PermitId>
}

export type Amount = { currency: 'NPR' | 'USD'; each: number }

export interface PermitLine {
  id: PermitId
  fee: PermitFee
  check?: string
  amount?: Amount
  /** Why there is no amount. */
  unknown?: string
  /** How a restricted-area amount was worked out. */
  working?: string
  counted: boolean
}

export interface PermitTotals {
  lines: PermitLine[]
  /** Whole-party totals of the counted lines, kept apart: we do not convert currency. */
  total: { NPR: number; USD: number }
  /** Counted lines with no amount, so missing from the totals. */
  missing: number
}

/** September to November, priced separately in Manaslu, Tsum and Nar Phu. */
export const isAutumnRate = (month: number) => month >= 8 && month <= 10

/** One person's restricted-area fee for a stay. A started week counts as a week. */
export function restrictedFee(rate: RestrictedRate, days: number): { usd: number; working: string } {
  const count = (n: number) => `${n} day${n === 1 ? '' : 's'}`
  if (rate.per === 'day') return { usd: rate.usd * days, working: `USD ${rate.usd} × ${count(days)}` }
  if (rate.per === 'block') {
    const more = Math.max(0, days - rate.days)
    return {
      usd: rate.usd + rate.extraPerDay * more,
      working: more
        ? `USD ${rate.usd} for ${rate.days} days + USD ${rate.extraPerDay} × ${count(more)}`
        : `USD ${rate.usd} for up to ${count(rate.days)}`,
    }
  }
  const { extra } = rate
  const weeks = Math.ceil(days / 7)
  if (extra.per === 'day') {
    const more = Math.max(0, days - 7)
    return {
      usd: rate.usd + extra.usd * more,
      working: more ? `USD ${rate.usd} first week + USD ${extra.usd} × ${count(more)}` : `USD ${rate.usd} for up to a week`,
    }
  }
  const base = Math.min(weeks, extra.afterWeeks)
  const more = weeks - base
  return {
    usd: rate.usd * base + extra.usd * more,
    working: `USD ${rate.usd} × ${base} week${base === 1 ? '' : 's'}${more ? ` + USD ${extra.usd} × ${more}` : ''}`,
  }
}

function priceLine(fee: PermitFee, q: PermitQuery): Pick<PermitLine, 'amount' | 'unknown' | 'working'> {
  const { rule } = fee
  if (!rule) return { unknown: 'Fee not confirmed' }
  if (rule.type === 'flat') {
    const npr = rule.npr[q.visitor]
    return npr === undefined ? { unknown: 'No published fee for this visitor type' } : { amount: { currency: 'NPR', each: npr } }
  }
  if (q.visitor === 'nepali') return { unknown: 'The Immigration Department sets this permit for foreign visitors' }
  if (q.restrictedDays === null) return { unknown: 'Enter the days your permit covers' }
  const { usd, working } = restrictedFee(isAutumnRate(q.month) ? rule.autumn : rule.rest, q.restrictedDays)
  return { amount: { currency: 'USD', each: usd }, working }
}

export function permitTotals(permits: readonly TrekPermit[], q: PermitQuery): PermitTotals {
  const lines = permits.map<PermitLine>(({ id, check }) => {
    const fee: PermitFee = PERMIT_FEES[id]
    return { id, fee, check, counted: !check || q.included.has(id), ...priceLine(fee, q) }
  })
  const counted = lines.filter((l) => l.counted)
  const sum = (currency: Amount['currency']) =>
    counted.reduce((n, l) => n + (l.amount?.currency === currency ? l.amount.each * q.people : 0), 0)
  return {
    lines,
    total: { NPR: sum('NPR'), USD: sum('USD') },
    missing: counted.filter((l) => !l.amount).length,
  }
}
