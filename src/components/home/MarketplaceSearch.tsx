import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { Search as SearchIcon, MapPin, X, ChevronRight, LocateFixed, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  SEARCH_CATEGORIES,
  QUICK_SHORTCUTS,
  searchSuggestions,
  buildResultsHref,
  placeholderFor,
  type SearchCategory,
  type Shortcut,
  type Suggestion,
} from '@/lib/search'

/**
 * Hero marketplace search. One component, two presentations:
 *  - variant="desktop": an inline white panel with a suggestions dropdown.
 *  - variant="mobile": a compact panel whose field opens a full-screen search.
 * Only one variant is mounted at a time (CSS breakpoints in the hero), so each
 * keeps its own category + query state without conflicting.
 */
export default function MarketplaceSearch({ variant }: { variant: 'desktop' | 'mobile' }) {
  return variant === 'desktop' ? <DesktopSearch /> : <MobileSearch />
}

/* ─────────────────────────── shared logic ─────────────────────────── */

function useSearchController() {
  const navigate = useNavigate()
  const [category, setCategory] = useState<SearchCategory>('All')
  const [query, setQuery] = useState('')

  // Suggestions while typing; shortcuts when the field is empty.
  const suggestions = useMemo(() => searchSuggestions(query, category), [query, category])

  const goResults = useCallback(
    (q: string, c: SearchCategory) => navigate(buildResultsHref(q, c)),
    [navigate],
  )
  const goHref = useCallback((href: string) => navigate(href), [navigate])

  const runShortcut = useCallback(
    (s: Shortcut, onNearby: () => void) => {
      if (s.kind === 'nearby') {
        onNearby()
        return
      }
      if (s.category) setCategory(s.category)
      goResults(s.query ?? '', s.category ?? category)
    },
    [category, goResults],
  )

  return { navigate, category, setCategory, query, setQuery, suggestions, goResults, goHref, runShortcut }
}

/** Geolocation for "Search nearby". Coordinates are kept out of the URL and
 *  stashed in sessionStorage; Explore reads them for a nearest-first sort. */
function useNearby(navigate: (to: string) => void) {
  const [status, setStatus] = useState<'idle' | 'loading' | 'denied' | 'unavailable'>('idle')

  const request = useCallback(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setStatus('unavailable')
      return
    }
    setStatus('loading')
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        try {
          sessionStorage.setItem('nb:near', `${pos.coords.latitude},${pos.coords.longitude}`)
        } catch {
          /* storage may be unavailable; Explore falls back gracefully */
        }
        setStatus('idle')
        navigate('/explore?near=me')
      },
      (err) => setStatus(err.code === err.PERMISSION_DENIED ? 'denied' : 'unavailable'),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
    )
  }, [navigate])

  return { status, request, reset: () => setStatus('idle') }
}

/* ─────────────────────────── category chips ─────────────────────────── */

function CategoryChips({
  category,
  onChange,
  size = 'md',
}: {
  category: SearchCategory
  onChange: (c: SearchCategory) => void
  size?: 'sm' | 'md'
}) {
  return (
    <div role="tablist" aria-label="Search category" className="flex flex-wrap gap-2">
      {SEARCH_CATEGORIES.map((c) => {
        const on = c.key === category
        if (!c.enabled) {
          return (
            <span
              key={c.key}
              aria-disabled="true"
              title="Coming soon — no searchable inventory yet"
              className={cn(
                'inline-flex cursor-not-allowed items-center gap-1 rounded-full border border-[#e4e6ec] bg-[#f6f4ef] font-semibold text-[#b4b8c2]',
                size === 'sm' ? 'px-3 py-1.5 text-[13px]' : 'px-4 py-2 text-[13px]',
              )}
            >
              {c.label}
              <span className="rounded-full bg-[#eceae4] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#9aa3b8]">
                Soon
              </span>
            </span>
          )
        }
        return (
          <button
            key={c.key}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => onChange(c.key)}
            className={cn(
              'rounded-full border font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40',
              size === 'sm' ? 'px-3 py-1.5 text-[13px]' : 'px-4 py-2 text-[13px]',
              on
                ? 'border-brand-500 bg-brand-500 text-white'
                : 'border-[#e4e6ec] bg-white text-[#55607a] hover:border-brand-500/40 hover:text-[#16213b]',
            )}
          >
            {c.label}
          </button>
        )
      })}
    </div>
  )
}

/* ─────────────────────────── suggestion row ─────────────────────────── */

function SuggestionRow({
  s,
  active,
  id,
  onSelect,
  onHover,
}: {
  s: Suggestion
  active: boolean
  id: string
  onSelect: () => void
  onHover: () => void
}) {
  if (s.kind === 'results') {
    return (
      <li
        id={id}
        role="option"
        aria-selected={active}
        onMouseDown={(e) => {
          e.preventDefault()
          onSelect()
        }}
        onMouseEnter={onHover}
        className={cn(
          'flex cursor-pointer items-center gap-2 px-4 py-3 text-[14px] font-bold text-brand-600',
          active && 'bg-brand-500/10',
        )}
      >
        <SearchIcon size={16} /> {s.label}
      </li>
    )
  }
  return (
    <li
      id={id}
      role="option"
      aria-selected={active}
      onMouseDown={(e) => {
        e.preventDefault()
        onSelect()
      }}
      onMouseEnter={onHover}
      className={cn(
        'flex cursor-pointer items-center justify-between gap-3 px-4 py-2.5',
        active && 'bg-[#f6f4ef]',
      )}
    >
      <span className="min-w-0">
        <span className="block truncate text-[14px] font-bold text-[#16213b]">{s.label}</span>
        {s.sub && <span className="block truncate text-[12.5px] text-[#9aa3b8]">{s.sub}</span>}
      </span>
      <span className="flex shrink-0 items-center gap-2">
        <span className="rounded-full bg-[#f1efe9] px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-[#7c808b]">
          {s.type}
        </span>
        <ChevronRight size={16} className="text-[#c2c6d0]" />
      </span>
    </li>
  )
}

/* ─────────────────────────── nearby notice ─────────────────────────── */

function NearbyFallback({
  status,
  onManual,
}: {
  status: 'denied' | 'unavailable'
  onManual: (place: string) => void
}) {
  const [place, setPlace] = useState('')
  return (
    <div className="rounded-2xl border border-[#e4e6ec] bg-[#faf8f5] p-3">
      <p className="text-[13px] font-semibold text-[#16213b]">
        {status === 'denied'
          ? 'Location is off. Enter a place instead.'
          : "Couldn't get your location. Enter a place instead."}
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (place.trim()) onManual(place.trim())
        }}
        className="mt-2 flex items-center gap-2"
      >
        <input
          value={place}
          onChange={(e) => setPlace(e.target.value)}
          placeholder="e.g. Pokhara, Everest, Chitwan"
          aria-label="Enter a place"
          className="h-10 min-w-0 flex-1 rounded-full border border-[#e4e6ec] bg-white px-4 text-[14px] focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
        />
        <button type="submit" className="btn-primary h-10 px-4 text-[13px]">
          Go
        </button>
      </form>
    </div>
  )
}

/* ─────────────────────────── desktop ─────────────────────────── */

function DesktopSearch() {
  const c = useSearchController()
  const nearby = useNearby(c.navigate)
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const rootRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const listboxId = useId()

  const showList = open && c.query.trim().length > 0 && c.suggestions.length > 0

  // Close on outside click.
  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [])

  useEffect(() => setActiveIndex(-1), [c.query, c.category])

  const select = (s: Suggestion) => {
    setOpen(false)
    c.goHref(s.href)
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setOpen(false)
      return
    }
    if (!showList) {
      if (e.key === 'Enter') c.goResults(c.query, c.category)
      return
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex((i) => (i + 1) % c.suggestions.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((i) => (i <= 0 ? c.suggestions.length - 1 : i - 1))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (activeIndex >= 0) select(c.suggestions[activeIndex])
      else c.goResults(c.query, c.category)
    }
  }

  return (
    <div
      ref={rootRef}
      className="rounded-[1.75rem] border border-black/5 bg-white/98 p-4 shadow-[0_24px_60px_-24px_rgba(16,16,20,0.55)] backdrop-blur sm:p-5"
    >
      <CategoryChips category={c.category} onChange={c.setCategory} />

      <div className="relative mt-3">
        <div className="flex items-center gap-2">
          <div className="flex min-w-0 flex-1 items-center gap-2 rounded-full border border-[#e4e6ec] bg-[#faf8f5] px-4 py-2.5 focus-within:border-brand-400 focus-within:ring-2 focus-within:ring-brand-500/20">
            <SearchIcon size={18} className="shrink-0 text-[#9aa3b8]" />
            <input
              ref={inputRef}
              type="text"
              role="combobox"
              aria-expanded={showList}
              aria-controls={listboxId}
              aria-autocomplete="list"
              aria-activedescendant={
                showList && activeIndex >= 0 ? `${listboxId}-opt-${activeIndex}` : undefined
              }
              aria-label={`Search ${c.category === 'All' ? 'Nepal' : c.category}`}
              value={c.query}
              placeholder={placeholderFor(c.category)}
              onChange={(e) => {
                c.setQuery(e.target.value)
                setOpen(true)
                nearby.reset()
              }}
              onFocus={() => setOpen(true)}
              onKeyDown={onKeyDown}
              className="min-w-0 flex-1 bg-transparent text-[15px] text-[#16213b] placeholder:text-[#9aa3b8] focus:outline-none"
            />
            {c.query && (
              <button
                type="button"
                onClick={() => {
                  c.setQuery('')
                  inputRef.current?.focus()
                }}
                aria-label="Clear search"
                className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-[#9aa3b8] hover:bg-[#eceae4] hover:text-[#16213b]"
              >
                <X size={15} />
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => c.goResults(c.query, c.category)}
            className="btn-primary shrink-0 px-6 py-3 text-[15px]"
          >
            Search
          </button>
        </div>

        {/* suggestions dropdown */}
        {showList && (
          <ul
            id={listboxId}
            role="listbox"
            aria-label="Search suggestions"
            className="absolute left-0 right-0 top-[calc(100%+0.5rem)] z-50 max-h-[22rem] overflow-y-auto rounded-2xl border border-black/5 bg-white py-1.5 shadow-[0_24px_60px_-20px_rgba(16,16,20,0.5)]"
          >
            {c.suggestions.map((s, i) => (
              <SuggestionRow
                key={s.id}
                s={s}
                active={i === activeIndex}
                id={`${listboxId}-opt-${i}`}
                onSelect={() => select(s)}
                onHover={() => setActiveIndex(i)}
              />
            ))}
          </ul>
        )}
      </div>

      {/* quick shortcuts (empty-state suggestions) */}
      {nearby.status === 'denied' || nearby.status === 'unavailable' ? (
        <div className="mt-3">
          <NearbyFallback
            status={nearby.status}
            onManual={(place) => {
              nearby.reset()
              c.goResults(place, 'All')
            }}
          />
        </div>
      ) : (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-[12.5px] font-bold text-[#9aa3b8]">Try</span>
          {QUICK_SHORTCUTS.map((s) => (
            <button
              key={s.label}
              type="button"
              onClick={() => c.runShortcut(s, nearby.request)}
              disabled={s.kind === 'nearby' && nearby.status === 'loading'}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#e4e6ec] bg-white px-3.5 py-1.5 text-[13px] font-semibold text-[#55607a] transition hover:border-brand-500/40 hover:text-[#16213b] disabled:opacity-60"
            >
              {s.kind === 'nearby' &&
                (nearby.status === 'loading' ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <LocateFixed size={14} className="text-brand-500" />
                ))}
              {s.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

/* ─────────────────────────── mobile ─────────────────────────── */

function MobileSearch() {
  const c = useSearchController()
  const nearby = useNearby(c.navigate)
  const [fullscreen, setFullscreen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const inputRef = useRef<HTMLInputElement>(null)

  // Lock body scroll while the full-screen search is open.
  useEffect(() => {
    if (!fullscreen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const t = setTimeout(() => inputRef.current?.focus(), 50)
    return () => {
      document.body.style.overflow = prev
      clearTimeout(t)
    }
  }, [fullscreen])

  useEffect(() => setActiveIndex(-1), [c.query, c.category])

  const close = () => {
    setFullscreen(false)
    nearby.reset()
  }
  const select = (s: Suggestion) => {
    close()
    c.goHref(s.href)
  }
  const submit = () => {
    close()
    c.goResults(c.query, c.category)
  }

  return (
    <div className="rounded-3xl border border-black/5 bg-white p-4 shadow-[0_18px_48px_-24px_rgba(16,16,20,0.5)]">
      <CategoryChips category={c.category} onChange={c.setCategory} size="sm" />

      {/* field acts as a button that opens the full-screen search */}
      <div className="mt-3 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setFullscreen(true)}
          className="flex min-w-0 flex-1 items-center gap-2 rounded-full border border-[#e4e6ec] bg-[#faf8f5] px-4 py-2.5 text-left"
        >
          <SearchIcon size={18} className="shrink-0 text-[#9aa3b8]" />
          <span className={cn('min-w-0 flex-1 truncate text-[15px]', c.query ? 'text-[#16213b]' : 'text-[#9aa3b8]')}>
            {c.query || 'Search Nepal'}
          </span>
        </button>
        <button type="button" onClick={submit} className="btn-primary shrink-0 px-5 py-3 text-[14px]">
          Search
        </button>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {QUICK_SHORTCUTS.slice(0, 4).map((s) => (
          <button
            key={s.label}
            type="button"
            onClick={() => c.runShortcut(s, nearby.request)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#e4e6ec] bg-white px-3 py-1.5 text-[12.5px] font-semibold text-[#55607a] hover:border-brand-500/40"
          >
            {s.kind === 'nearby' && <LocateFixed size={13} className="text-brand-500" />}
            {s.label}
          </button>
        ))}
      </div>

      {/* full-screen search overlay — portalled to <body> so it escapes the hero's
          stacking context and covers the fixed site header. */}
      {fullscreen &&
        createPortal(
        <div className="fixed inset-0 z-[80] flex flex-col bg-white" role="dialog" aria-modal="true" aria-label="Search Nepal">
          <div className="flex items-center justify-between border-b border-[#eceae4] px-4 py-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand-500">Marketplace</p>
              <h2 className="text-[20px] font-extrabold text-[#16213b]">Search Nepal</h2>
            </div>
            <button
              type="button"
              onClick={close}
              className="rounded-full px-3 py-1.5 text-[15px] font-bold text-brand-600 hover:bg-brand-500/10"
            >
              Done
            </button>
          </div>

          <div className="border-b border-[#eceae4] px-4 py-3">
            <CategoryChips category={c.category} onChange={c.setCategory} size="sm" />
            <div className="mt-3 flex items-center gap-2">
              <div className="flex min-w-0 flex-1 items-center gap-2 rounded-full border border-[#e4e6ec] bg-[#faf8f5] px-4 py-2.5 focus-within:border-brand-400 focus-within:ring-2 focus-within:ring-brand-500/20">
                <SearchIcon size={18} className="shrink-0 text-[#9aa3b8]" />
                <input
                  ref={inputRef}
                  type="text"
                  role="combobox"
                  aria-expanded={c.suggestions.length > 0}
                  aria-autocomplete="list"
                  aria-label={`Search ${c.category === 'All' ? 'Nepal' : c.category}`}
                  value={c.query}
                  placeholder={placeholderFor(c.category)}
                  onChange={(e) => {
                    c.setQuery(e.target.value)
                    nearby.reset()
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') submit()
                  }}
                  className="min-w-0 flex-1 bg-transparent text-[15px] text-[#16213b] placeholder:text-[#9aa3b8] focus:outline-none"
                />
                {c.query && (
                  <button
                    type="button"
                    onClick={() => {
                      c.setQuery('')
                      inputRef.current?.focus()
                    }}
                    aria-label="Clear search"
                    className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-[#9aa3b8] hover:bg-[#eceae4]"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>
              <button type="button" onClick={submit} className="btn-primary shrink-0 px-5 py-3 text-[14px]">
                Search
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto overscroll-contain px-2 py-2">
            {nearby.status === 'denied' || nearby.status === 'unavailable' ? (
              <div className="p-2">
                <NearbyFallback
                  status={nearby.status}
                  onManual={(place) => {
                    close()
                    c.goResults(place, 'All')
                  }}
                />
              </div>
            ) : c.query.trim() ? (
              <ul role="listbox" aria-label="Search suggestions">
                {c.suggestions.map((s, i) => (
                  <SuggestionRow
                    key={s.id}
                    s={s}
                    active={i === activeIndex}
                    id={`m-opt-${i}`}
                    onSelect={() => select(s)}
                    onHover={() => setActiveIndex(i)}
                  />
                ))}
              </ul>
            ) : (
              <div className="px-2 py-1">
                <p className="px-2 py-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#9aa3b8]">
                  Suggestions
                </p>
                <ul>
                  {QUICK_SHORTCUTS.map((s) => (
                    <li key={s.label}>
                      <button
                        type="button"
                        onClick={() => c.runShortcut(s, nearby.request)}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left hover:bg-[#f6f4ef]"
                      >
                        {s.kind === 'nearby' ? (
                          <LocateFixed size={18} className="shrink-0 text-brand-500" />
                        ) : (
                          <MapPin size={18} className="shrink-0 text-[#9aa3b8]" />
                        )}
                        <span className="text-[15px] font-semibold text-[#16213b]">{s.label}</span>
                        <ChevronRight size={16} className="ml-auto text-[#c2c6d0]" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>,
          document.body,
        )}
    </div>
  )
}
