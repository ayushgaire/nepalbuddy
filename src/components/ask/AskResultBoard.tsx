import { Link } from 'react-router-dom'
import { ArrowRight, Wallet, CornerDownRight } from 'lucide-react'
import type { AskResult, AskFollowup } from '@/lib/search'
import AskCard from '@/components/ask/AskCard'
import { Verified, Estimate, NoVerifiedAnswer } from '@/components/trust/TrustChips'

/* The Ask Nepal result board — the "interactive travel experience" the answer
   renders into, not a chat paragraph (brief §C). Visual place cards, an estimated
   budget, contextual follow-up questions, honest sourcing, and browse paths that
   keep the non-AI site reachable. Everything here is the REAL catalogue. */

export default function AskResultBoard({
  result,
  onFollowup,
  onReset,
}: {
  result: AskResult
  onFollowup: (f: AskFollowup) => void
  onReset?: () => void
}) {
  const { items, interpreted, filtersApplied, totalMatches, estBudget, followups, alsoMatched, exploreHref } = result

  return (
    <div className="text-left">
      {/* What we understood — shown so it can be trusted or corrected */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[13px] font-semibold text-muted">
            {result.query ? 'Reading your ask as' : 'Showing'}
          </p>
          <p className="text-[18px] font-bold leading-tight text-ink" style={{ fontFamily: 'Clash Display, Plus Jakarta Sans, sans-serif' }}>
            {interpreted}
          </p>
        </div>
        {onReset && (
          <button type="button" onClick={onReset} className="shrink-0 text-[13px] font-bold text-brand-600 hover:text-brand-700">
            Clear
          </button>
        )}
      </div>

      {filtersApplied.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {filtersApplied.map((f) => (
            <span key={f} className="rounded-full bg-paper px-2.5 py-0.5 text-[11.5px] font-semibold text-muted ring-1 ring-inset ring-line">
              {f}
            </span>
          ))}
        </div>
      )}

      {result.empty ? (
        <div className="mt-4">
          <NoVerifiedAnswer detail="Try fewer words, a different region, or one of these:" />
          <FollowupRow followups={followups} onFollowup={onFollowup} />
        </div>
      ) : (
        <>
          {/* estimated budget — clearly an estimate, never a live quote */}
          {estBudget && (
            <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-token border border-line bg-paper/70 px-3 py-2 text-[13px]">
              <Wallet size={15} className="text-brand-600" />
              <span className="font-bold text-ink">
                {estBudget.tripMin
                  ? `~$${estBudget.tripMin.toLocaleString()}–${estBudget.tripMax?.toLocaleString()} land cost`
                  : `~$${estBudget.perDayMin}–${estBudget.perDayMax}/day`}
              </span>
              <Estimate>excl. permits &amp; flights</Estimate>
            </div>
          )}

          {/* the visual board */}
          <ul className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3">
            {items.map((it) => (
              <li key={it.slug}>
                <AskCard item={it} compact />
              </li>
            ))}
          </ul>

          {/* browse paths + sourcing */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <Link to={exploreHref} className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-[13.5px] font-bold text-white transition hover:bg-brand-600">
              Open all {totalMatches} in Explore <ArrowRight size={15} />
            </Link>
            <span className="inline-flex items-center gap-1.5 text-[12px] text-faint">
              <Verified /> sourced from NepalBuddy’s catalogue
            </span>
          </div>

          {(alsoMatched.stays > 0 || alsoMatched.experiences > 0) && (
            <p className="mt-2 text-[12.5px] text-muted">
              Also matched:{' '}
              {alsoMatched.stays > 0 && (
                <Link to={`/hotels?q=${encodeURIComponent(result.query)}`} className="font-bold text-brand-600 hover:underline">
                  {alsoMatched.stays} {alsoMatched.stays === 1 ? 'stay' : 'stays'}
                </Link>
              )}
              {alsoMatched.stays > 0 && alsoMatched.experiences > 0 && ' · '}
              {alsoMatched.experiences > 0 && (
                <Link to={`/activities?q=${encodeURIComponent(result.query)}`} className="font-bold text-brand-600 hover:underline">
                  {alsoMatched.experiences} {alsoMatched.experiences === 1 ? 'experience' : 'experiences'}
                </Link>
              )}
            </p>
          )}

          {/* keep refining — suggested follow-up questions */}
          {followups.length > 0 && <FollowupRow followups={followups} onFollowup={onFollowup} />}
        </>
      )}
    </div>
  )
}

function FollowupRow({ followups, onFollowup }: { followups: AskFollowup[]; onFollowup: (f: AskFollowup) => void }) {
  return (
    <div className="mt-4">
      <p className="mb-2 inline-flex items-center gap-1.5 text-[12px] font-semibold text-muted">
        <CornerDownRight size={13} /> Keep refining
      </p>
      <div className="flex flex-wrap gap-2">
        {followups.map((f) => (
          <button
            key={f.label}
            type="button"
            onClick={() => onFollowup(f)}
            className="rounded-full border border-line bg-surface px-3 py-1.5 text-[12.5px] font-semibold text-ink transition hover:border-brand-500/40 hover:text-brand-600"
          >
            {f.label}
          </button>
        ))}
      </div>
    </div>
  )
}
