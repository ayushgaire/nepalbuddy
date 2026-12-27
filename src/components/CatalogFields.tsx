import type { ReactNode } from 'react'
import { ChevronDown, Search, X } from 'lucide-react'

type Field = { label: string; value: string | null; onChange: (value: string) => void }

const control = 'h-12 w-full rounded-xl border border-line bg-white text-base font-normal text-ink placeholder:text-muted hover:border-ink-900/40 focus:border-ink-900 focus:outline-none focus:ring-2 focus:ring-ink-900/15 md:text-sm'

export function CatalogSelect({ label, value, onChange, children }: Field & { children: ReactNode }) {
  return (
    <label className="block min-w-0 text-sm font-medium">
      {label}
      <span className="relative mt-1.5 block">
        <select
          className={control + ' cursor-pointer appearance-none truncate pl-3 pr-7'}
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
        >
          {children}
        </select>
        <ChevronDown className="pointer-events-none absolute right-2 top-4" size={16} aria-hidden />
      </span>
    </label>
  )
}

export function CatalogSearch({ label, placeholder, value, onChange }: Field & { placeholder: string }) {
  return (
    <div className="relative col-span-full min-w-0 md:col-span-1">
      <label className="block text-sm font-medium">
        {label}
        <span className="relative mt-1.5 block">
          <Search className="pointer-events-none absolute left-3 top-4 text-muted" size={17} aria-hidden />
          <input className={control + ' pl-10 pr-10'} placeholder={placeholder} value={value ?? ''} onChange={(e) => onChange(e.target.value)} />
        </span>
      </label>
      {value && (
        <button type="button" className="absolute bottom-0 right-0 grid size-12 place-items-center" onClick={() => onChange('')} aria-label="Clear search">
          <X size={17} aria-hidden />
        </button>
      )}
    </div>
  )
}
