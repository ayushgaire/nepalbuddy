import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search as SearchIcon } from 'lucide-react'
import { destinations } from '@/data/destinations'
import DestinationCard from '@/components/DestinationCard'

export default function SearchPage() {
  const [params, setParams] = useSearchParams()
  const [q, setQ] = useState(params.get('q') ?? '')

  useEffect(() => {
    setQ(params.get('q') ?? '')
  }, [params])

  const results = useMemo(() => {
    const query = q.trim().toLowerCase()
    if (!query) return []
    return destinations.filter((d) => {
      const hay = `${d.name} ${d.region} ${d.category} ${d.summary} ${d.difficulty ?? ''} ${d.tagline}`.toLowerCase()
      return hay.includes(query)
    })
  }, [q])

  return (
    <div className="pt-16">
      <div className="border-b border-ink-900/[0.07] bg-white">
        <div className="container-px py-10">
          <h1 className="font-display text-3xl font-bold text-ink-900 sm:text-4xl">Search</h1>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              setParams(q ? { q } : {}, { replace: true })
            }}
            className="mt-5 flex items-center gap-2 rounded-full border border-ink-900/10 bg-[#faf8f5] p-2"
          >
            <SearchIcon size={20} className="ml-3 text-ink-400" />
            <input
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Try “Everest”, “1 day hike”, “safari”…"
              className="min-w-0 flex-1 bg-transparent px-1 text-[15px] focus:outline-none"
            />
            <button type="submit" className="btn-primary px-5 py-2.5 text-sm">
              Search
            </button>
          </form>
        </div>
      </div>

      <div className="container-px py-10">
        {q.trim() ? (
          <>
            <p className="mb-5 text-sm text-ink-500">
              <span className="font-bold text-ink-900">{results.length}</span> result
              {results.length === 1 ? '' : 's'} for “{q}”
            </p>
            {results.length > 0 ? (
              <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                {results.map((d) => (
                  <DestinationCard key={d.slug} dest={d} />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-ink-900/15 p-12 text-center text-ink-500">
                Nothing matched “{q}”. Try a region, a category, or a mountain name.
              </div>
            )}
          </>
        ) : (
          <div className="rounded-2xl border border-dashed border-ink-900/15 p-12 text-center text-ink-500">
            Start typing to search {destinations.length}+ destinations across Nepal.
          </div>
        )}
      </div>
    </div>
  )
}
