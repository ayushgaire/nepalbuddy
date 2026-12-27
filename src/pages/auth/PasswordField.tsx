import { useId, useState, type ReactNode, type InputHTMLAttributes } from 'react'
import { Eye, EyeOff } from 'lucide-react'

interface PasswordFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  hint?: string
  action?: ReactNode
}

export default function PasswordField({ label, hint, action, ...input }: PasswordFieldProps) {
  const id = useId()
  const [visible, setVisible] = useState(false)

  return (
    <div>
      <div className="mb-1 flex flex-wrap items-center justify-between gap-x-2 text-xs">
        <label htmlFor={id} className="text-sm font-semibold text-ink-600">{label}</label>
        {action}
        {hint && <span id={`${id}-hint`} className="text-ink-500">{hint}</span>}
      </div>
      <div className="relative">
        <input
          {...input}
          id={id}
          type={visible ? 'text' : 'password'}
          aria-describedby={hint ? `${id}-hint` : undefined}
          className="nb-auth !pr-12"
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={`${visible ? 'Hide' : 'Show'} ${label.toLowerCase()}`}
          aria-pressed={visible}
          className="absolute right-0.5 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-xl text-ink-500 hover:text-ink-700"
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  )
}
