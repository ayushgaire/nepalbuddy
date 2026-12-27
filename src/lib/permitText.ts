// How a permit fee reads anywhere on the site: the figure from data/permitFees
// with its source and the day we read it, or "Fee not confirmed".

import { ARRIVAL_CHECKED_ISO, ARRIVAL_ESSENTIALS, ARRIVAL_STAGES } from '@/data/arrival'
import { PERMIT_FEES, type PermitFee, type PermitId, type RestrictedRate } from '@/data/permitFees'
import type { PlanningSource } from '@/data/planningSources'
import { formatVerified } from '@/lib/trust'

export const NOT_CONFIRMED = 'Fee not confirmed'

export interface FeeText {
  name: string
  text: string
  /** Absent when the fee is not confirmed. */
  source?: PlanningSource
  conflict?: string
}

/** Records named "No ..." say a place needs no permit, so they carry no fee. */
export const needsNoPermit = (name: string) => name.startsWith('No ')

function rateText(rate: RestrictedRate): string {
  if (rate.per === 'day') return `USD ${rate.usd} per person per day`
  if (rate.per === 'block') {
    return `USD ${rate.usd} per person for the first ${rate.days} days, then USD ${rate.extraPerDay} a day`
  }
  const { extra } = rate
  const first = extra.afterWeeks === 1
    ? `USD ${rate.usd} per person for the first week`
    : `USD ${rate.usd} per person per week for ${extra.afterWeeks} weeks`
  return `${first}, then USD ${extra.usd} a ${extra.per}`
}

function ruleText({ rule }: PermitFee): string {
  if (!rule) return NOT_CONFIRMED
  if (rule.type === 'restricted') {
    return rule.autumn === rule.rest
      ? rateText(rule.autumn)
      : `Sep–Nov: ${rateText(rule.autumn)}. Dec–Aug: ${rateText(rule.rest)}`
  }
  const rupees = (n: number) => `NPR ${n.toLocaleString('en-US')}`
  return [
    rule.npr.foreign !== undefined && `${rupees(rule.npr.foreign)} foreign visitors`,
    rule.npr.saarc !== undefined && `${rupees(rule.npr.saarc)} SAARC`,
  ].filter(Boolean).join(' · ')
}

export function permitFeeTexts(ids: readonly PermitId[] | undefined): FeeText[] {
  if (!ids?.length) return [{ name: 'Permit', text: NOT_CONFIRMED }]
  return ids.map((id) => {
    const fee: PermitFee = PERMIT_FEES[id]
    return { name: fee.name, text: ruleText(fee), source: fee.rule && fee.source, conflict: fee.conflict }
  })
}

/** The tourist visa, from the arrival guide's own dated record. */
export function visaFeeText(): FeeText | undefined {
  const stage = ARRIVAL_STAGES.find((s) => s.title === 'Visa on arrival')
  const quick = ARRIVAL_ESSENTIALS.find((e) => e.label === 'Visa on arrival')
  return stage && quick && {
    name: 'Nepal Tourist Visa',
    text: `${quick.value} (${quick.note.replace(/\.$/, '')})`,
    source: { name: stage.source, url: stage.url, checked: ARRIVAL_CHECKED_ISO },
  }
}

export const readOn = (source: PlanningSource) => `read ${formatVerified(source.checked)}`

/** The same information as one line of plain text, for checklists. */
export function feeSentence(ids: readonly PermitId[] | undefined): string {
  return permitFeeTexts(ids)
    .map((f, _, all) => [
      all.length > 1 ? `${f.name}: ` : '',
      f.text,
      f.source ? ` (${f.source.name}, ${readOn(f.source)})` : '',
      f.conflict ? ` ${f.conflict}` : '',
    ].join(''))
    .join(' · ')
}
