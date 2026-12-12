import { BadgeCheck, CircleHelp, Sparkles } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatVerifiedRelative, VERIFIED_EXPLAINER, NO_VERIFIED_ANSWER } from '@/lib/trust'

/* ─────────────────────────────────────────────────────────────────────────
   The trust primitives. One small family that makes the product's honesty
   visible wherever a fact appears, and keeps the four states visually distinct
   (brief §C): verified fact · estimate · future AI suggestion · no answer.

   Orange is reserved for actions and this mark — so a Verified chip reads as a
   deliberate signal, not decoration.
   ───────────────────────────────────────────────────────────────────────── */

/** A verified catalogue fact. Shows the date the catalogue was last checked. */
export function Verified({
  date,
  label = 'Verified',
  className,
}: {
  date?: string
  label?: string
  className?: string
}) {
  const when = formatVerifiedRelative(date)
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border border-brand-500/30 bg-brand-500/[0.06] px-2 py-0.5 text-[11px] font-bold text-brand-700',
        className,
      )}
      title={VERIFIED_EXPLAINER}
    >
      <BadgeCheck size={12} className="text-brand-600" aria-hidden />
      {label} · {when}
    </span>
  )
}

/** An estimated figure (cost, duration) — never a live quote. */
export function Estimate({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border border-line bg-paper px-2 py-0.5 text-[11px] font-semibold text-muted',
        className,
      )}
      title="An estimate from catalogue data, not a live price. Confirm with the operator."
    >
      <span className="font-bold text-faint">Est.</span>
      {children}
    </span>
  )
}

/** Placeholder for a future (rung 3) AI-composed suggestion — clearly marked as
    not-yet-verified so it can never be mistaken for a catalogue fact. Unused in
    Phase 1's UI but part of the family so the distinction exists from day one. */
export function AiSuggestion({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border border-flagblue/25 bg-flagblue/[0.06] px-2 py-0.5 text-[11px] font-semibold text-flagblue',
        className,
      )}
      title="A suggestion, not a verified catalogue fact. Check before relying on it."
    >
      <Sparkles size={11} aria-hidden />
      Suggested
      {children ? <>· {children}</> : null}
    </span>
  )
}

/** The honest empty state: we would rather say this than invent an answer. */
export function NoVerifiedAnswer({
  detail,
  className,
}: {
  detail?: string
  className?: string
}) {
  return (
    <div
      className={cn(
        'flex items-start gap-2.5 rounded-token-lg border border-dashed border-line bg-paper/60 p-4 text-left',
        className,
      )}
    >
      <CircleHelp size={18} className="mt-0.5 shrink-0 text-faint" aria-hidden />
      <p className="text-[13.5px] leading-relaxed text-muted">
        <span className="font-bold text-ink">{NO_VERIFIED_ANSWER}</span>
        {detail ? <> {detail}</> : null}
      </p>
    </div>
  )
}
