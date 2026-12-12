// Trust model for the catalogue. The whole product bet is that every fact we
// surface is grounded in NepalBuddy's own data and honestly labelled — see
// docs/REDESIGN-STRATEGY.md §1. These helpers keep that labelling consistent.
//
// The static catalogue in src/data has no per-item verified timestamp, so we
// label facts with the date the catalogue was last checked as a whole. This is
// deliberately honest: it is a "checked on" date, not a guarantee of accuracy,
// and prices/costs are always shown as ESTIMATES, never as live quotes.

/** The date the catalogue content was last reviewed. Bump when data is checked. */
export const CATALOG_VERIFIED_ISO = '2026-12-07'

/** Short human date, e.g. "7 Dec 2026". */
export function formatVerified(iso: string = CATALOG_VERIFIED_ISO): string {
  const d = new Date(iso + 'T00:00:00')
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

/**
 * Honest relative age of the catalogue check, e.g. "today", "yesterday",
 * "4 days ago". Falls back to the absolute date once it is over two weeks old.
 * Day granularity on purpose: catalogue facts are human-checked on a date, so a
 * finer "seconds ago" would imply a freshness that never happened. Live readings
 * that really are fetched each visit (e.g. weather) carry their own stamp.
 */
export function formatVerifiedRelative(
  iso: string = CATALOG_VERIFIED_ISO,
  now: Date = new Date(),
): string {
  const d = new Date(iso + 'T00:00:00')
  if (Number.isNaN(d.getTime())) return iso
  const dayMs = 86_400_000
  const checked = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())
  const days = Math.round((today - checked) / dayMs)
  if (days <= 0) return 'today'
  if (days === 1) return 'yesterday'
  if (days <= 14) return `${days} days ago`
  return formatVerified(iso)
}

/** One honest sentence for the Verified chip's tooltip / aria description. */
export const VERIFIED_EXPLAINER =
  'Drawn from NepalBuddy’s own catalogue, last checked ' +
  formatVerified() +
  '. Details and prices can change — confirm with the operator before you book.'

/** Copy for an honest "no verified answer" state (never invent one). */
export const NO_VERIFIED_ANSWER =
  'We don’t have a verified answer for that yet.'
