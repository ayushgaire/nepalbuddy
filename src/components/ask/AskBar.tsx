import { useRef } from 'react'
import { Search, ArrowRight, X } from 'lucide-react'
import { cn } from '@/lib/utils'

/* The one primary action: ask Nepal a real question. A single field over a photo,
   with runnable example queries. Presentational — the hero owns the query + result
   state and decides what submit does (render the board inline, here on the home
   page, with no round-trip). Tone adapts the field to a dark photo or light paper. */

export default function AskBar({
  value,
  onChange,
  onSubmit,
  tone = 'light',
  placeholder = 'Ask Nepal anything — “a calm week near Pokhara under $40/day”',
  autoFocus = false,
}: {
  value: string
  onChange: (v: string) => void
  onSubmit: () => void
  tone?: 'light' | 'dark'
  placeholder?: string
  autoFocus?: boolean
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const dark = tone === 'light' // "light" tone = sits on a dark photo

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit()
      }}
      className={cn(
        'flex items-center gap-2 rounded-full p-1.5 pl-4 shadow-lift ring-1 transition',
        dark
          ? 'bg-white/95 ring-white/40 backdrop-blur focus-within:ring-white'
          : 'bg-surface ring-line focus-within:ring-brand-500/50',
      )}
    >
      <Search size={20} className="shrink-0 text-faint" aria-hidden />
      <label className="sr-only" htmlFor="ask-nepal">Ask Nepal</label>
      <input
        id="ask-nepal"
        ref={inputRef}
        type="text"
        autoFocus={autoFocus}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="min-w-0 flex-1 bg-transparent py-2.5 text-[15px] text-ink placeholder:text-faint focus:outline-none sm:text-[16px]"
      />
      {value && (
        <button
          type="button"
          onClick={() => {
            onChange('')
            inputRef.current?.focus()
          }}
          aria-label="Clear"
          className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-faint hover:bg-paper hover:text-ink"
        >
          <X size={16} />
        </button>
      )}
      <button
        type="submit"
        className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-brand-500 px-5 py-2.5 text-[14px] font-bold text-white transition hover:bg-brand-600 active:scale-[0.98]"
      >
        Ask <ArrowRight size={16} />
      </button>
    </form>
  )
}

export function AskExamples({
  examples,
  onPick,
  tone = 'light',
}: {
  examples: string[]
  onPick: (q: string) => void
  tone?: 'light' | 'dark'
}) {
  const dark = tone === 'light'
  return (
    <div className="flex flex-wrap gap-2">
      {examples.map((ex) => (
        <button
          key={ex}
          type="button"
          onClick={() => onPick(ex)}
          className={cn(
            'rounded-full border px-3 py-1.5 text-[12.5px] font-semibold transition',
            dark
              ? 'border-white/25 bg-white/10 text-white/90 backdrop-blur hover:border-white/60 hover:bg-white/20'
              : 'border-line bg-surface text-ink hover:border-brand-500/40 hover:text-brand-600',
          )}
        >
          {ex}
        </button>
      ))}
    </div>
  )
}
