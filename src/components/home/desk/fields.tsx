import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from 'react'
import { Search } from 'lucide-react'
import { cn } from '@/lib/utils'

const control =
  'h-12 w-full min-w-0 rounded-xl border border-hub-line bg-white px-3 text-base font-semibold text-hub-ink outline-offset-0 aria-[invalid=true]:border-red-700 sm:text-[15px]'

interface FieldProps {
  label: string
  error?: string
  className?: string
  children: (ids: { id: string; 'aria-invalid': boolean; 'aria-describedby'?: string }) => ReactNode
}

function Field({ label, error, className, children }: FieldProps) {
  const id = useId()
  const errorId = `${id}-error`
  return (
    <div className={cn('min-w-0', className)}>
      <label htmlFor={id} className="mb-1.5 block text-[13px] font-semibold text-hub-muted">
        {label}
      </label>
      {children({ id, 'aria-invalid': Boolean(error), 'aria-describedby': error ? errorId : undefined })}
      {error && (
        <p id={errorId} className="mt-1 text-[13px] font-semibold text-red-700">
          {error}
        </p>
      )}
    </div>
  )
}

export function SelectField({
  label,
  error,
  className,
  value,
  onChange,
  options,
  ...rest
}: {
  label: string
  error?: string
  className?: string
  value: string
  onChange: (value: string) => void
  options: readonly { id: string; label: string }[]
} & Omit<SelectHTMLAttributes<HTMLSelectElement>, 'onChange' | 'value'>) {
  return (
    <Field label={label} error={error} className={className}>
      {(ids) => (
        <select {...rest} {...ids} value={value} onChange={(e) => onChange(e.target.value)} className={control}>
          {options.map((o) => (
            <option key={o.id} value={o.id}>
              {o.label}
            </option>
          ))}
        </select>
      )}
    </Field>
  )
}

export function InputField({
  label,
  error,
  className,
  value,
  onChange,
  ...rest
}: {
  label: string
  error?: string
  className?: string
  value: string
  onChange: (value: string) => void
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'>) {
  return (
    <Field label={label} error={error} className={className}>
      {(ids) => <input {...rest} {...ids} value={value} onChange={(e) => onChange(e.target.value)} className={control} />}
    </Field>
  )
}

export function SubmitButton({ children }: { children: ReactNode }) {
  return (
    <button
      type="submit"
      className="inline-flex h-12 w-full items-center justify-center gap-2 self-end rounded-xl bg-hub-accent px-6 text-[15px] font-bold text-white transition hover:bg-hub-accent-dark"
    >
      <Search size={17} aria-hidden /> {children}
    </button>
  )
}

/** The results area under a form; announced when it changes. */
export function ResultPanel({ title, note, children }: { title: string; note?: ReactNode; children: ReactNode }) {
  return (
    <div className="mt-5 border-t border-hub-line pt-5">
      <h3 className="text-base font-bold text-hub-ink" aria-live="polite">
        {title}
      </h3>
      {note && <p className="mt-1 max-w-2xl text-sm text-hub-muted">{note}</p>}
      <div className="mt-4">{children}</div>
    </div>
  )
}

export const resultCard = 'rounded-2xl border border-hub-line bg-white p-4'
export const unconfirmed = 'inline-flex rounded-full bg-hub-soft px-2.5 py-1 text-[12px] font-bold text-hub-forest'
export const textLink = 'font-semibold text-hub-forest underline underline-offset-2 hover:text-hub-forest-dark'
