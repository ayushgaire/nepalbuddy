import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import SmartImage from '@/components/SmartImage'
import { catalog, kindLabel, type CatalogItem, type ItemKind } from '@/lib/catalog'
import { button, card, field, heading } from './styles'

const KINDS: { id: ItemKind; label: string }[] = [
  { id: 'destination', label: 'Places' },
  { id: 'hotel', label: 'Stays' },
  { id: 'activity', label: 'Activities' },
]

export default function AddPlaces({
  inTrip,
  onAdd,
}: {
  inTrip: { kind: ItemKind; slug: string }[]
  onAdd: (item: CatalogItem) => void
}) {
  const [kind, setKind] = useState<ItemKind>('destination')
  const [query, setQuery] = useState('')
  const taken = useMemo(() => new Set(inTrip.map((i) => `${i.kind}:${i.slug}`)), [inTrip])
  const needle = query.trim().toLowerCase()
  const list = catalog[kind].filter(
    (c) => !needle || c.name.toLowerCase().includes(needle) || c.sub.toLowerCase().includes(needle),
  )

  return (
    <section id="add" aria-labelledby="add-title" className={`${card} p-4 sm:p-5`}>
      <h2 id="add-title" className={heading}>Add a stop</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        {KINDS.map((k) => (
          <button
            key={k.id}
            type="button"
            aria-pressed={kind === k.id}
            onClick={() => setKind(k.id)}
            className={kind === k.id ? `${button} !border-hub-forest !bg-hub-forest !text-white` : button}
          >
            {k.label}
          </button>
        ))}
      </div>
      <div className="relative mt-3">
        <Search size={16} aria-hidden className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-hub-muted" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className={`${field} pl-9`}
          aria-label={`Search ${kindLabel(kind).toLowerCase()} names`}
          placeholder="Search by name or area"
        />
      </div>
      <ul className="mt-3 max-h-80 space-y-1 overflow-y-auto">
        {list.map((c) => {
          const added = taken.has(`${c.kind}:${c.slug}`)
          return (
            <li key={c.slug} className="flex items-center gap-3 rounded-xl p-1.5 hover:bg-hub-soft/60">
              <SmartImage src={c.image} alt="" gradient={c.gradient} sizes="64px" className="hidden h-11 w-16 shrink-0 rounded-lg min-[420px]:block" />
              <div className="min-w-0 flex-1">
                <p className="break-words text-sm font-bold text-hub-ink">{c.name}</p>
                <p className="truncate text-[13px] text-hub-muted">{c.sub}</p>
              </div>
              <button type="button" className={button} disabled={added} onClick={() => onAdd(c)} aria-label={added ? `${c.name} is in this trip` : `Add ${c.name}`}>
                {added ? 'Added' : 'Add'}
              </button>
            </li>
          )
        })}
        {!list.length && <li className="py-6 text-center text-sm text-hub-muted">Nothing matches “{query}”.</li>}
      </ul>
    </section>
  )
}
