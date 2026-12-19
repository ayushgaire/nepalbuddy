import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Map as MapIcon, Navigation, BedDouble, ArrowRight } from 'lucide-react'
import NepalMap from '@/components/map/NepalMap'
import { destinations } from '@/data/destinations'
import { regionHasStays } from '@/lib/today'
import type { TodayActivity, TodayRegion } from '@/data/today'

function directionsUrl(lat: number, lng: number): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`
}

/** Compact map that pins the current picks. Pins and the selected caption update
 *  together with the cards when the region changes; each place links to its plan
 *  and to directions. "Nearby stays" shows only where the catalogue has stays. */
export default function TodayMapPreview({
  region,
  picks,
}: {
  region: TodayRegion
  picks: TodayActivity[]
}) {
  const places = useMemo(
    () =>
      picks
        .map((p) => destinations.find((d) => d.slug === p.slug))
        .filter((d): d is NonNullable<typeof d> => !!d && d.lat != null && d.lng != null),
    [picks],
  )

  const [selectedSlug, setSelectedSlug] = useState<string | null>(places[0]?.slug ?? null)
  // Keep the selection in step with the current picks (region switch, rotation).
  useEffect(() => {
    setSelectedSlug((prev) => (places.some((p) => p.slug === prev) ? prev : places[0]?.slug ?? null))
  }, [places])

  const selected = places.find((p) => p.slug === selectedSlug) ?? null
  const showStays = regionHasStays(region)

  if (places.length === 0) return null

  return (
    <div className="mt-6 overflow-hidden rounded-token-xl border border-line bg-surface">
      <NepalMap
        places={places}
        selectedSlug={selectedSlug}
        onSelect={setSelectedSlug}
        scrollZoom={false}
        showTooltip
        fullscreen
        colorByCategory={false}
        className="h-[220px] w-full sm:h-[260px]"
      />

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line px-4 py-3">
        {selected && (
          <div className="min-w-0">
            <p className="truncate text-[13px] font-bold text-ink">{selected.shortName ?? selected.name}</p>
            <div className="mt-0.5 flex items-center gap-3 text-[12px]">
              <Link to={`/destinations/${selected.slug}`} className="font-semibold text-brand-600 hover:text-brand-700">
                View plan
              </Link>
              <a
                href={directionsUrl(selected.lat!, selected.lng!)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-muted hover:text-ink"
              >
                <Navigation size={12} aria-hidden /> Directions
              </a>
            </div>
          </div>
        )}

        <div className="ml-auto flex items-center gap-3">
          {showStays && selected && (
            <Link
              to="/hotels"
              className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-muted transition hover:text-ink"
            >
              <BedDouble size={14} aria-hidden /> Nearby stays
            </Link>
          )}
          <Link
            to="/explore"
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-3.5 py-1.5 text-[12.5px] font-semibold text-ink transition hover:border-brand-500/40 hover:text-brand-600"
          >
            <MapIcon size={14} className="text-brand-500" aria-hidden /> Explore on map <ArrowRight size={13} aria-hidden />
          </Link>
        </div>
      </div>
    </div>
  )
}
