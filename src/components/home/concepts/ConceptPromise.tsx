import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search } from 'lucide-react'
import { buildResultsHref } from '@/lib/search'
import { Verified } from '@/components/trust/TrustChips'

/* ── Concept E · "One promise, one photo" ──
   Radical restraint. One full-bleed image, one specific promise, one field,
   generous space. No carousel, no flags, no cards. The polish baseline — lowest
   risk, least differentiated on its own. */

export default function ConceptPromise() {
  const [q, setQ] = useState('')
  const navigate = useNavigate()
  return (
    <section
      className="relative flex min-h-[640px] items-end overflow-hidden bg-ink"
      aria-label="Plan your Nepal trip"
    >
      <img
        src="/images/annapurna-base-camp.jpg"
        alt="The Annapurna Sanctuary at dawn, Nepal"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/20 to-ink/30" />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-14 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h1
            className="text-balance text-[clamp(2.6rem,6vw,4.75rem)] font-semibold leading-[0.98] text-white"
            style={{ fontFamily: 'Clash Display, Plus Jakarta Sans, sans-serif' }}
          >
            Everything for your Nepal trip, from landing to leaving
          </h1>
          <p className="mt-4 max-w-lg text-[16px] leading-relaxed text-white/85">
            Treks, temples, lakes and jungle — planned from one honest, verified source.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault()
              navigate(buildResultsHref(q, 'All'))
            }}
            className="mt-7 flex max-w-xl items-center gap-2 rounded-full bg-white/95 p-1.5 pl-4 shadow-lift backdrop-blur"
          >
            <Search size={20} className="shrink-0 text-faint" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Where in Nepal?"
              aria-label="Search Nepal"
              className="min-w-0 flex-1 bg-transparent py-2.5 text-[16px] text-ink placeholder:text-faint focus:outline-none"
            />
            <button type="submit" className="rounded-full bg-brand-500 px-6 py-2.5 text-[14px] font-bold text-white hover:bg-brand-600">
              Search
            </button>
          </form>

          <p className="mt-4 inline-flex items-center gap-2 text-[12.5px] text-white/70">
            <Verified /> Every place on NepalBuddy is checked, not generated.
          </p>
        </div>
      </div>
    </section>
  )
}
