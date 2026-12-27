import { useId, type ReactNode } from 'react'
import { ShieldAlert } from 'lucide-react'
import type { PlanningSource } from '@/data/planningSources'
import { formatVerifiedDate } from '@/lib/verified'
import { ExternalTextLink, card } from '@/components/destination/ui'
import { field } from '@/components/trips/styles'
import { cn } from '@/lib/utils'

/** A labelled input or select with its help and error text wired up. */
export function Field({
  label,
  help,
  error,
  children,
}: {
  label: string
  help?: string
  error?: string
  children: (props: { id: string; className: string; 'aria-describedby'?: string; 'aria-invalid'?: boolean }) => ReactNode
}) {
  const id = useId()
  const note = error ?? help
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1 block text-sm font-bold text-hub-ink">
        {label}
      </label>
      {children({
        id,
        className: cn(field, error && 'border-red-600'),
        'aria-describedby': note ? `${id}-note` : undefined,
        'aria-invalid': error ? true : undefined,
      })}
      {note && (
        <p id={`${id}-note`} className={cn('mt-1 text-[13px]', error ? 'font-semibold text-red-700' : 'text-hub-muted')}>
          {note}
        </p>
      )}
    </div>
  )
}

/** The safety notice that sits above altitude and flight guidance. */
export function SafetyNotice({ children }: { children: ReactNode }) {
  return (
    <div role="note" className="flex gap-3 rounded-2xl border border-red-300 bg-red-50 p-4 text-sm leading-relaxed text-red-900">
      <ShieldAlert size={20} className="mt-0.5 shrink-0" aria-hidden />
      <div>{children}</div>
    </div>
  )
}

export function Sources({ list }: { list: PlanningSource[] }) {
  return (
    <div className="mt-4 text-[13px] text-hub-muted">
      <p className="font-bold text-hub-ink">Sources</p>
      <ul className="flex flex-col items-start">
        {list.map((s) => (
          <li key={s.url}>
            <ExternalTextLink href={s.url}>
              {s.name} (read {formatVerifiedDate(s.checked)})
            </ExternalTextLink>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function Stat({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className={`${card} p-4`}>
      <p className="text-[13px] font-bold text-hub-muted">{label}</p>
      <p className="mt-1 font-display text-2xl leading-tight text-hub-ink">{value}</p>
      {note && <p className="mt-1 text-[13px] text-hub-muted">{note}</p>}
    </div>
  )
}
