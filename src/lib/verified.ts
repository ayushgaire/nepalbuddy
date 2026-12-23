// Verified-source convention. NepalBuddy shows figures and claims with the
// authority they came from and, where a real hand-check happened, the date it
// was last checked. This is deliberately NOT a live/auto timestamp: only pass a
// genuine verification date you actually confirmed, never `new Date()`.

/** A citable source behind a figure or claim. */
export interface VerifiedSource {
  /** Human-readable authority, e.g. 'Nepal Tourism Board'. */
  label: string
  /** Link to the authoritative page, when one exists. */
  url?: string
}

/** Format an ISO date (YYYY-MM-DD) as a UTC medium date, e.g. '18 Dec 2026'. */
export function formatVerifiedDate(iso: string): string {
  return new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' }).format(
    new Date(iso),
  )
}
