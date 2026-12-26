import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, X } from 'lucide-react'
import AskBar, { AskExamples } from '@/components/ask/AskBar'
import AskResultBoard from '@/components/ask/AskResultBoard'
import type { AskResult } from '@/lib/search'

/* "Ask Nepal": the header search and old /search links open it as /?ask=1 or
   /?ask=<question>. Answers come only from the site's own catalogue. */
export default function AskPanel() {
  const [params, setParams] = useSearchParams()
  const askParam = params.get('ask')
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [result, setResult] = useState<AskResult | null>(null)
  const [examples, setExamples] = useState<string[]>([])

  // The engine indexes the whole catalogue, so it is fetched on first use.
  const run = async (q: string) => {
    const trimmed = q.trim()
    if (!trimmed) return
    setQuery(trimmed)
    const { askNepal } = await import('@/lib/search')
    setResult(askNepal(trimmed))
  }

  useEffect(() => {
    if (askParam == null) return
    setOpen(true)
    if (askParam !== '1') void run(askParam)
    const next = new URLSearchParams(params)
    next.delete('ask')
    setParams(next, { replace: true })
    // After the panel has been laid out, bring it up under the header.
    window.setTimeout(
      () => document.getElementById('travel-desk')?.scrollIntoView({ block: 'start', behavior: 'instant' as ScrollBehavior }),
      80,
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [askParam])

  useEffect(() => {
    if (open && examples.length === 0) void import('@/lib/search').then((m) => setExamples(m.ASK_EXAMPLES))
  }, [open, examples.length])

  if (!open) return null

  return (
    <section aria-label="Ask Nepal" className="mb-4 rounded-[19px] border border-hub-line bg-hub-surface p-4 shadow-desk sm:p-6">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-[15px] font-bold text-hub-ink">
          <Search size={17} className="text-hub-forest" aria-hidden /> Ask Nepal
        </h2>
        <button
          type="button"
          onClick={() => {
            setOpen(false)
            setResult(null)
            setQuery('')
          }}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold text-hub-muted hover:bg-hub-soft"
        >
          <X size={15} aria-hidden /> Close
        </button>
      </div>
      <AskBar value={query} onChange={setQuery} onSubmit={() => void run(query)} tone="dark" autoFocus placeholder="Places, treks, weekend trips…" />
      {!result && examples.length > 0 && (
        <div className="mt-3">
          <AskExamples examples={examples.slice(0, 3)} onPick={(q) => void run(q)} tone="dark" />
        </div>
      )}
      {result && (
        <div className="mt-4 border-t border-hub-line pt-4" aria-live="polite">
          <AskResultBoard
            result={result}
            onFollowup={(f) => void run(f.query)}
            onReset={() => {
              setQuery('')
              setResult(null)
            }}
          />
        </div>
      )}
    </section>
  )
}
