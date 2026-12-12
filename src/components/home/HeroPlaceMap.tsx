import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { MapPin, X, ArrowRight, Navigation } from 'lucide-react'
import NepalMap from '@/components/map/NepalMap'
import { nearby } from '@/data/destinations'
import { Verified } from '@/components/trust/TrustChips'
import type { Destination } from '@/data/types'

/* Tap a hero place → see exactly where it is and what real, verified places sit
   near it. The map and the distances are computed from the catalogue's own
   coordinates (no invented spots), and every nearby card links to its guide. */

interface HeroPlaceMapProps {
  place: Destination
  onClose: () => void
}

export default function HeroPlaceMap({ place, onClose }: HeroPlaceMapProps) {
  const near = useMemo(() => nearby(place.slug, 6), [place.slug])
  const [activeSlug, setActiveSlug] = useState<string>(place.slug)

  const places = useMemo<Destination[]>(() => [place, ...near], [place, near])
  const active = places.find((p) => p.slug === activeSlug) ?? place

  // Reset selection whenever a different place is opened.
  useEffect(() => setActiveSlug(place.slug), [place.slug])

  // Close on Escape and lock background scroll while open.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`${place.shortName ?? place.name} on the map`}
    >
      <button
        type="button"
        aria-label="Close map"
        onClick={onClose}
        className="absolute inset-0 bg-ink/70 backdrop-blur-sm"
      />

      <div className="relative flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-token-xl bg-surface shadow-lift sm:flex-row">
        {/* Map */}
        <div className="relative h-[42vh] w-full bg-paper sm:h-auto sm:min-h-[460px] sm:flex-1">
          <NepalMap
            places={places}
            selectedSlug={activeSlug}
            onSelect={setActiveSlug}
            colorByCategory
            showTooltip
            fullscreen={false}
            className="h-full w-full"
          />
        </div>

        {/* Detail rail */}
        <div className="flex w-full shrink-0 flex-col sm:w-[340px]">
          <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
            <div className="min-w-0">
              <p className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-brand-600">
                <MapPin size={13} /> {active.region}
              </p>
              <h2
                className="mt-0.5 truncate text-[20px] font-bold leading-tight text-ink"
                style={{ fontFamily: 'Clash Display, Plus Jakarta Sans, sans-serif' }}
              >
                {active.shortName ?? active.name}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-faint transition hover:bg-paper hover:text-ink"
            >
              <X size={18} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-4">
            {active.tagline && (
              <p className="mb-4 text-[13.5px] leading-relaxed text-muted">{active.tagline}</p>
            )}
            <Link
              to={`/destinations/${active.slug}`}
              onClick={onClose}
              className="mb-5 inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-[13px] font-bold text-white transition hover:bg-brand-600"
            >
              Open the guide <ArrowRight size={15} />
            </Link>

            <p className="mb-2 inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-wide text-faint">
              <Navigation size={13} /> Nearby
            </p>
            <ul className="space-y-1">
              {near.map((d) => (
                <li key={d.slug}>
                  <button
                    type="button"
                    onClick={() => setActiveSlug(d.slug)}
                    aria-pressed={d.slug === activeSlug}
                    className={
                      'flex w-full items-center justify-between gap-3 rounded-token-lg px-3 py-2 text-left transition ' +
                      (d.slug === activeSlug
                        ? 'bg-brand-500/10 ring-1 ring-inset ring-brand-500/30'
                        : 'hover:bg-paper')
                    }
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-[14px] font-semibold text-ink">
                        {d.shortName ?? d.name}
                      </span>
                      <span className="block truncate text-[12px] text-faint">{d.region}</span>
                    </span>
                    <span className="shrink-0 text-[12px] font-semibold text-muted">
                      {Math.round(d.km)} km
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <p className="flex items-center gap-1.5 border-t border-line px-5 py-3 text-[11.5px] text-faint">
            <Verified /> Mapped from real coordinates. Distances are straight-line.
          </p>
        </div>
      </div>
    </div>
  )
}
